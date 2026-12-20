import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  kioskPin: z.string().min(4).max(8).default("1234"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).default("MALE"),
  phone: z.string().min(1),
  email: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  nationalId: z.string().optional().nullable(),
  departmentId: z.string().min(1),
  positionId: z.string().min(1),
  shiftId: z.string().min(1),
  hireDate: z.string().optional(),
  contractType: z.enum(["PERMANENT", "FIXED_TERM", "PROBATION", "PART_TIME"]).default("PERMANENT"),
  contractStartDate: z.string().optional().nullable(),
  contractEndDate: z.string().optional().nullable(),
  baseSalary: z.coerce.number().min(0),
  bankName: z.string().optional().nullable(),
  bankAccount: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "ON_LEAVE", "SUSPENDED", "RESIGNED"]).default("ACTIVE"),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  const where =
    authRes.user.role === "EMPLOYEE" && authRes.user.employeeId
      ? { organizationId: authRes.org.id, id: authRes.user.employeeId }
      : { organizationId: authRes.org.id };

  const data = await prisma.employee.findMany({
    where,
    include: {
      department: { select: { id: true, name: true } },
      position: { select: { id: true, name: true } },
      shift: { select: { id: true, name: true, startTime: true, endTime: true } },
    },
    orderBy: { code: "asc" },
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const qrToken = `HRMS-QR-${parsed.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "")}-${Date.now().toString().slice(-4)}`;

    const created = await prisma.$transaction(async (tx) => {
      const emp = await tx.employee.create({
        data: {
          organizationId: authRes.org.id,
          code: parsed.code.trim(),
          qrToken,
          kioskPin: parsed.kioskPin,
          firstName: parsed.firstName.trim(),
          lastName: parsed.lastName.trim(),
          gender: parsed.gender,
          phone: parsed.phone.trim(),
          email: parsed.email || null,
          address: parsed.address || null,
          nationalId: parsed.nationalId || null,
          departmentId: parsed.departmentId,
          positionId: parsed.positionId,
          shiftId: parsed.shiftId,
          hireDate: parsed.hireDate ? new Date(parsed.hireDate) : new Date(),
          contractType: parsed.contractType,
          contractStartDate: parsed.contractStartDate ? new Date(parsed.contractStartDate) : null,
          contractEndDate: parsed.contractEndDate ? new Date(parsed.contractEndDate) : null,
          baseSalary: parsed.baseSalary,
          bankName: parsed.bankName || null,
          bankAccount: parsed.bankAccount || null,
          status: parsed.status,
        },
      });

      // Auto-initialize leave balances for current year based on organization's custom leave types
      const currentYear = new Date().getFullYear();
      const leaveTypes = await tx.leaveType.findMany({
        where: { organizationId: authRes.org.id, isActive: true },
      });
      for (const lt of leaveTypes) {
        if (lt.applicableGender !== "ALL" && lt.applicableGender !== emp.gender) continue;
        await tx.leaveBalance.create({
          data: {
            employeeId: emp.id,
            leaveTypeId: lt.id,
            year: currentYear,
            entitledDays: lt.defaultDaysPerYear,
          },
        });
      }

      return emp;
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "Employee",
      entityId: created.id,
      details: { code: created.code, name: `${created.firstName} ${created.lastName}` },
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    if (!parsed.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const updated = await prisma.employee.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        kioskPin: parsed.kioskPin,
        firstName: parsed.firstName.trim(),
        lastName: parsed.lastName.trim(),
        gender: parsed.gender,
        phone: parsed.phone.trim(),
        email: parsed.email || null,
        address: parsed.address || null,
        nationalId: parsed.nationalId || null,
        departmentId: parsed.departmentId,
        positionId: parsed.positionId,
        shiftId: parsed.shiftId,
        hireDate: parsed.hireDate ? new Date(parsed.hireDate) : undefined,
        contractType: parsed.contractType,
        contractStartDate: parsed.contractStartDate ? new Date(parsed.contractStartDate) : null,
        contractEndDate: parsed.contractEndDate ? new Date(parsed.contractEndDate) : null,
        baseSalary: parsed.baseSalary,
        bankName: parsed.bankName || null,
        bankAccount: parsed.bankAccount || null,
        status: parsed.status,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "UPDATE",
      entity: "Employee",
      entityId: updated.id,
    });
    return NextResponse.json({ data: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  try {
    await prisma.employee.delete({ where: { id } });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "DELETE",
      entity: "Employee",
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບພະນັກງານທີ່ມີຂໍ້ມູນເງິນເດືອນອ້າງອີງໄດ້" }, { status: 400 });
  }
}
