import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { calculateLeaveWorkingDays } from "@/lib/hrm-calc";
import { logAudit } from "@/lib/audit";

const createSchema = z.object({
  employeeId: z.string().optional(),
  leaveTypeId: z.string().min(1),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  reason: z.string().min(2),
  documentRef: z.string().optional().nullable(),
});

const actionSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["MANAGER_APPROVE", "APPROVE", "REJECT"]),
  rejectReason: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  const year = new Date().getFullYear();
  const isEmp = authRes.user.role === "EMPLOYEE" && authRes.user.employeeId;

  const [requests, balances] = await Promise.all([
    prisma.leaveRequest.findMany({
      where: {
        organizationId: authRes.org.id,
        ...(isEmp ? { employeeId: authRes.user.employeeId! } : {}),
      },
      include: {
        employee: { include: { department: true } },
        leaveType: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.leaveBalance.findMany({
      where: {
        year,
        employee: {
          organizationId: authRes.org.id,
          ...(isEmp ? { id: authRes.user.employeeId! } : {}),
        },
      },
      include: {
        employee: { select: { id: true, code: true, firstName: true, lastName: true } },
        leaveType: { select: { id: true, code: true, name: true, isPaid: true } },
      },
      orderBy: [{ employee: { code: "asc" } }, { leaveType: { code: "asc" } }],
    }),
  ]);

  return NextResponse.json({ requests, balances });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  try {
    const parsed = createSchema.parse(await req.json());
    const empId =
      authRes.user.role === "EMPLOYEE"
        ? authRes.user.employeeId
        : parsed.employeeId || authRes.user.employeeId;

    if (!empId) {
      return NextResponse.json({ error: "ກະລຸນາເລືອກພະນັກງານ" }, { status: 400 });
    }

    const [emp, leaveType, holidays] = await Promise.all([
      prisma.employee.findUnique({ where: { id: empId }, include: { shift: true } }),
      prisma.leaveType.findUnique({ where: { id: parsed.leaveTypeId } }),
      prisma.holiday.findMany({ where: { organizationId: authRes.org.id } }),
    ]);

    if (!emp || !leaveType) {
      return NextResponse.json({ error: "ບໍ່ພົບພະນັກງານ ຫຼື ປະເພດການລາພັກ" }, { status: 404 });
    }

    const startDate = new Date(parsed.startDate);
    const endDate = new Date(parsed.endDate);
    const holidayIsoDates = holidays.map((h) => h.holidayDate.toISOString().slice(0, 10));
    const totalDays = calculateLeaveWorkingDays(
      startDate,
      endDate,
      emp.shift.workDays,
      holidayIsoDates
    );

    if (totalDays <= 0) {
      return NextResponse.json(
        { error: "ຊ່ວງວັນທີທີ່ເລືອກບໍ່ມີວັນເຮັດວຽກ (ກົງກັບວັນພັກທັງໝົດ ຫຼື ວັນສິ້ນສຸດນ້ອຍກວ່າວັນເລີ່ມ)" },
        { status: 400 }
      );
    }

    // Check remaining quota
    const year = startDate.getFullYear();
    const balance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId: emp.id, leaveTypeId: leaveType.id, year } },
    });

    if (balance) {
      const remaining =
        Number(balance.entitledDays) + Number(balance.carriedOverDays) - Number(balance.usedDays);
      if (totalDays > remaining) {
        return NextResponse.json(
          { error: `ໂຄຕ້າວັນພັກຄົງເຫຼືອບໍ່ພຽງພໍ (ຄົງເຫຼືອ ${remaining} ວັນ, ຂໍລາ ${totalDays} ວັນ)` },
          { status: 400 }
        );
      }
    }

    const count = await prisma.leaveRequest.count();
    const requestNo = `LV-${year}-${String(count + 1).padStart(4, "0")}`;

    const created = await prisma.leaveRequest.create({
      data: {
        organizationId: authRes.org.id,
        requestNo,
        employeeId: emp.id,
        leaveTypeId: leaveType.id,
        startDate,
        endDate,
        totalDays,
        reason: parsed.reason.trim(),
        documentRef: parsed.documentRef || null,
        status: "PENDING",
      },
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE_LEAVE_REQUEST",
      entity: "LeaveRequest",
      entityId: created.id,
      details: { requestNo, totalDays, leaveType: leaveType.code },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;

  try {
    const parsed = actionSchema.parse(await req.json());
    const reqRec = await prisma.leaveRequest.findUnique({
      where: { id: parsed.id },
      include: { leaveType: true },
    });
    if (!reqRec) return NextResponse.json({ error: "Leave request not found" }, { status: 404 });
    if (reqRec.status === "APPROVED" || reqRec.status === "REJECTED") {
      return NextResponse.json({ error: "ຄຳຂໍນີ້ໄດ້ດຳເນີນການແລ້ວ" }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.decision === "REJECT") {
        return tx.leaveRequest.update({
          where: { id: reqRec.id },
          data: {
            status: "REJECTED",
            rejectReason: parsed.rejectReason || "ບໍ່ອະນຸມັດ",
            approvedById: authRes.user.id,
            approvedAt: new Date(),
          },
        });
      }

      if (parsed.decision === "MANAGER_APPROVE" && authRes.user.role === "MANAGER") {
        return tx.leaveRequest.update({
          where: { id: reqRec.id },
          data: {
            status: "MANAGER_APPROVED",
            managerApprovedById: authRes.user.id,
            managerApprovedAt: new Date(),
          },
        });
      }

      // Final Approval (ADMIN or direct APPROVE): deduct LeaveBalance in ACID transaction
      const year = reqRec.startDate.getFullYear();
      await tx.leaveBalance.upsert({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: reqRec.employeeId,
            leaveTypeId: reqRec.leaveTypeId,
            year,
          },
        },
        update: {
          usedDays: { increment: reqRec.totalDays },
        },
        create: {
          employeeId: reqRec.employeeId,
          leaveTypeId: reqRec.leaveTypeId,
          year,
          entitledDays: reqRec.leaveType.defaultDaysPerYear,
          usedDays: reqRec.totalDays,
        },
      });

      return tx.leaveRequest.update({
        where: { id: reqRec.id },
        data: {
          status: "APPROVED",
          approvedById: authRes.user.id,
          approvedAt: new Date(),
        },
      });
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: `LEAVE_${parsed.decision}`,
      entity: "LeaveRequest",
      entityId: updated.id,
      details: { requestNo: updated.requestNo, status: updated.status },
    });

    return NextResponse.json({ data: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
