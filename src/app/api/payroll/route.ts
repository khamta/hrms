import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { calculateOtAmount, calculatePayrollLine } from "@/lib/hrm-calc";
import { logAudit } from "@/lib/audit";

const runSchema = z.object({
  year: z.coerce.number().int().min(2020).max(2100),
  month: z.coerce.number().int().min(1).max(12),
  note: z.string().optional().nullable(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["APPROVED", "PAID"]),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const isEmp = authRes.user.role === "EMPLOYEE" && authRes.user.employeeId;

  const runs = await prisma.payrollRun.findMany({
    where: { organizationId: authRes.org.id },
    include: {
      items: {
        where: isEmp ? { employeeId: authRes.user.employeeId! } : undefined,
        include: {
          employee: {
            include: { department: true, position: true },
          },
        },
        orderBy: { employee: { code: "asc" } },
      },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  return NextResponse.json({
    data: runs,
    currencySymbol: authRes.org.currencySymbol,
  });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  try {
    const parsed = runSchema.parse(await req.json());
    const periodStart = new Date(parsed.year, parsed.month - 1, 1);
    const periodEnd = new Date(parsed.year, parsed.month, 0, 23, 59, 59);

    const existing = await prisma.payrollRun.findUnique({
      where: {
        organizationId_year_month: {
          organizationId: authRes.org.id,
          year: parsed.year,
          month: parsed.month,
        },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: `ມີຮອບເງິນເດືອນ ${parsed.month}/${parsed.year} ໃນລະບົບແລ້ວ` },
        { status: 400 }
      );
    }

    const employees = await prisma.employee.findMany({
      where: { organizationId: authRes.org.id, status: "ACTIVE" },
      include: {
        welfareBenefits: {
          where: { isActive: true },
          include: { welfareType: true },
        },
      },
    });

    if (employees.length === 0) {
      return NextResponse.json({ error: "ບໍ່ມີພະນັກງານ Active ໃນອົງກອນນີ້" }, { status: 400 });
    }

    const [attendances, otRequests, leaveRequests, welfareClaims] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: { organizationId: authRes.org.id, workDate: { gte: periodStart, lte: periodEnd } },
      }),
      prisma.overtimeRequest.findMany({
        where: {
          organizationId: authRes.org.id,
          status: "APPROVED",
          otDate: { gte: periodStart, lte: periodEnd },
        },
      }),
      prisma.leaveRequest.findMany({
        where: {
          organizationId: authRes.org.id,
          status: "APPROVED",
          startDate: { gte: periodStart, lte: periodEnd },
        },
        include: { leaveType: true },
      }),
      prisma.welfareClaim.findMany({
        where: {
          organizationId: authRes.org.id,
          status: "APPROVED",
          claimDate: { gte: periodStart, lte: periodEnd },
        },
        include: { welfareType: true },
      }),
    ]);

    const runNo = `PAY-${parsed.year}${String(parsed.month).padStart(2, "0")}-${authRes.org.code}`;

    const createdRun = await prisma.$transaction(async (tx) => {
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      const itemsCreate = employees.map((emp) => {
        const baseSalary = Number(emp.baseSalary);
        const empAtt = attendances.filter((a) => a.employeeId === emp.id);
        const workedDays = empAtt.filter((a) => a.checkInAt).length;
        const lateMinutes = empAtt.reduce((s, a) => s + a.lateMinutes, 0);
        const absentDays = empAtt.filter((a) => a.status === "ABSENT").length;

        const empOt = otRequests.filter((o) => o.employeeId === emp.id);
        const otHours = empOt.reduce((s, o) => s + Number(o.hours), 0);
        const otAmount = empOt.reduce(
          (s, o) => s + calculateOtAmount(baseSalary, Number(o.hours), Number(o.multiplier)),
          0
        );

        const unpaidLeaveDays = leaveRequests
          .filter((l) => l.employeeId === emp.id && !l.leaveType.isPaid)
          .reduce((s, l) => s + Number(l.totalDays), 0);

        let welfareAllowance = 0;
        let bonusAmount = 0;
        let ssoDeduction = 0;
        let otherDeduction = 0;

        for (const wb of emp.welfareBenefits) {
          if (!wb.welfareType.includeInPayroll) continue;
          const baseVal =
            wb.customAmount !== null ? Number(wb.customAmount) : Number(wb.welfareType.defaultAmount);
          let computed = 0;
          if (wb.welfareType.calcMode === "FIXED_MONTHLY") computed = baseVal;
          else if (wb.welfareType.calcMode === "PERCENT_SALARY") computed = Math.round((baseSalary * baseVal) / 100);
          else if (wb.welfareType.calcMode === "PER_DAY_WORKED") computed = Math.round(baseVal * (workedDays || 22));

          if (wb.welfareType.isDeduction) {
            if (wb.welfareType.category === "SSO") ssoDeduction += computed;
            else otherDeduction += computed;
          } else {
            if (wb.welfareType.category === "BONUS") bonusAmount += computed;
            else welfareAllowance += computed;
          }
        }

        const empClaims = welfareClaims
          .filter((c) => c.employeeId === emp.id && c.welfareType.includeInPayroll)
          .reduce((s, c) => s + Number(c.amount), 0);

        const calc = calculatePayrollLine({
          baseSalary,
          otAmount,
          welfareAllowance,
          welfareClaims: empClaims,
          bonusAmount,
          lateMinutes,
          unpaidLeaveDays: unpaidLeaveDays + absentDays,
          ssoDeduction,
          otherDeduction,
        });

        totalGross += calc.grossSalary;
        totalDeductions += calc.totalDeductions;
        totalNet += calc.netSalary;

        return {
          employeeId: emp.id,
          baseSalary,
          workedDays,
          lateMinutes,
          absentDays,
          otHours,
          otAmount,
          welfareAllowance,
          welfareClaims: empClaims,
          bonusAmount,
          lateDeduction: calc.lateDeduction,
          unpaidLeaveDeduction: calc.unpaidLeaveDeduction,
          ssoDeduction,
          taxDeduction: calc.taxDeduction,
          otherDeduction: calc.otherDeduction,
          grossSalary: calc.grossSalary,
          totalDeductions: calc.totalDeductions,
          netSalary: calc.netSalary,
        };
      });

      return tx.payrollRun.create({
        data: {
          organizationId: authRes.org.id,
          runNo,
          year: parsed.year,
          month: parsed.month,
          periodStart,
          periodEnd,
          status: "DRAFT",
          totalGross,
          totalDeductions,
          totalNet,
          employeeCount: itemsCreate.length,
          note: parsed.note || null,
          items: { create: itemsCreate },
        },
        include: { items: true },
      });
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "GENERATE_PAYROLL",
      entity: "PayrollRun",
      entityId: createdRun.id,
      details: { runNo, employeeCount: createdRun.employeeCount, totalNet: Number(createdRun.totalNet) },
    });

    return NextResponse.json({ data: createdRun }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = patchSchema.parse(await req.json());
    const updated = await prisma.payrollRun.update({
      where: { id: parsed.id },
      data: {
        status: parsed.status,
        approvedById: authRes.user.id,
        approvedAt: parsed.status === "APPROVED" ? new Date() : undefined,
        paidAt: parsed.status === "PAID" ? new Date() : undefined,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: `PAYROLL_${parsed.status}`,
      entity: "PayrollRun",
      entityId: updated.id,
    });
    return NextResponse.json({ data: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
