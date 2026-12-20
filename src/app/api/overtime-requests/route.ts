import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const createSchema = z.object({
  employeeId: z.string().optional(),
  otDate: z.string().min(8),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  hours: z.coerce.number().positive(),
  otType: z.enum(["NORMAL_DAY", "WEEKEND", "HOLIDAY"]).default("NORMAL_DAY"),
  reason: z.string().min(2),
});

const patchSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectReason: z.string().optional().nullable(),
});

const otMultipliers = {
  NORMAL_DAY: 1.5,
  WEEKEND: 2.0,
  HOLIDAY: 3.0,
};

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const isEmp = authRes.user.role === "EMPLOYEE" && authRes.user.employeeId;

  const data = await prisma.overtimeRequest.findMany({
    where: {
      organizationId: authRes.org.id,
      ...(isEmp ? { employeeId: authRes.user.employeeId! } : {}),
    },
    include: { employee: { include: { department: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data });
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
    if (!empId) return NextResponse.json({ error: "ກະລຸນາເລືອກພະນັກງານ" }, { status: 400 });

    const count = await prisma.overtimeRequest.count();
    const year = new Date(parsed.otDate).getFullYear();
    const requestNo = `OT-${year}-${String(count + 1).padStart(4, "0")}`;

    const created = await prisma.overtimeRequest.create({
      data: {
        organizationId: authRes.org.id,
        requestNo,
        employeeId: empId,
        otDate: new Date(parsed.otDate),
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        hours: parsed.hours,
        otType: parsed.otType,
        multiplier: otMultipliers[parsed.otType],
        reason: parsed.reason.trim(),
        status: "PENDING",
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE_OT_REQUEST",
      entity: "OvertimeRequest",
      entityId: created.id,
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
    const parsed = patchSchema.parse(await req.json());
    const updated = await prisma.overtimeRequest.update({
      where: { id: parsed.id },
      data: {
        status: parsed.decision,
        approvedById: authRes.user.id,
        approvedAt: new Date(),
        rejectReason: parsed.decision === "REJECTED" ? parsed.rejectReason || "ບໍ່ອະນຸມັດ" : null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: `OT_${parsed.decision}`,
      entity: "OvertimeRequest",
      entityId: updated.id,
    });
    return NextResponse.json({ data: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
