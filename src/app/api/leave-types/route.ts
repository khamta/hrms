import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  defaultDaysPerYear: z.coerce.number().min(0).default(15),
  isPaid: z.boolean().optional(),
  allowCarryOver: z.boolean().optional(),
  maxCarryOverDays: z.coerce.number().min(0).default(0),
  requireDocument: z.boolean().optional(),
  applicableGender: z.enum(["ALL", "MALE", "FEMALE"]).default("ALL"),
  minAdvanceDays: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().optional(),
  description: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.leaveType.findMany({
    where: { organizationId: authRes.org.id },
    orderBy: { code: "asc" },
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const created = await prisma.$transaction(async (tx) => {
      const lt = await tx.leaveType.create({
        data: {
          organizationId: authRes.org.id,
          code: parsed.code.trim(),
          name: parsed.name.trim(),
          defaultDaysPerYear: parsed.defaultDaysPerYear,
          isPaid: parsed.isPaid ?? true,
          allowCarryOver: parsed.allowCarryOver ?? false,
          maxCarryOverDays: parsed.maxCarryOverDays,
          requireDocument: parsed.requireDocument ?? false,
          applicableGender: parsed.applicableGender,
          minAdvanceDays: parsed.minAdvanceDays,
          isActive: parsed.isActive ?? true,
          description: parsed.description || null,
        },
      });
      // Auto-provision leave balance for existing active employees for current year
      const year = new Date().getFullYear();
      const employees = await tx.employee.findMany({
        where: { organizationId: authRes.org.id, status: "ACTIVE" },
      });
      for (const emp of employees) {
        if (lt.applicableGender !== "ALL" && lt.applicableGender !== emp.gender) continue;
        await tx.leaveBalance.upsert({
          where: { employeeId_leaveTypeId_year: { employeeId: emp.id, leaveTypeId: lt.id, year } },
          update: {},
          create: { employeeId: emp.id, leaveTypeId: lt.id, year, entitledDays: lt.defaultDaysPerYear },
        });
      }
      return lt;
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "LeaveType",
      entityId: created.id,
      details: { code: created.code, name: created.name },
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
    const updated = await prisma.leaveType.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        defaultDaysPerYear: parsed.defaultDaysPerYear,
        isPaid: parsed.isPaid ?? true,
        allowCarryOver: parsed.allowCarryOver ?? false,
        maxCarryOverDays: parsed.maxCarryOverDays,
        requireDocument: parsed.requireDocument ?? false,
        applicableGender: parsed.applicableGender,
        minAdvanceDays: parsed.minAdvanceDays,
        isActive: parsed.isActive ?? true,
        description: parsed.description || null,
      },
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
    await prisma.leaveType.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບປະເພດລາພັກທີ່ມີຄຳຂໍອ້າງອີງໄດ້" }, { status: 400 });
  }
}
