import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  breakMinutes: z.coerce.number().int().min(0).default(60),
  lateGraceMinutes: z.coerce.number().int().min(0).default(15),
  earlyLeaveMinutes: z.coerce.number().int().min(0).default(15),
  otMultiplier: z.coerce.number().min(1).default(1.5),
  workDays: z.string().default("1,2,3,4,5"),
  officeLat: z.coerce.number().optional().nullable(),
  officeLng: z.coerce.number().optional().nullable(),
  geofenceRadiusM: z.coerce.number().int().min(10).default(300),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.workShift.findMany({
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
    const created = await prisma.workShift.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        breakMinutes: parsed.breakMinutes,
        lateGraceMinutes: parsed.lateGraceMinutes,
        earlyLeaveMinutes: parsed.earlyLeaveMinutes,
        otMultiplier: parsed.otMultiplier,
        workDays: parsed.workDays,
        officeLat: parsed.officeLat || null,
        officeLng: parsed.officeLng || null,
        geofenceRadiusM: parsed.geofenceRadiusM,
        isActive: parsed.isActive ?? true,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "WorkShift",
      entityId: created.id,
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
    const updated = await prisma.workShift.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        breakMinutes: parsed.breakMinutes,
        lateGraceMinutes: parsed.lateGraceMinutes,
        earlyLeaveMinutes: parsed.earlyLeaveMinutes,
        otMultiplier: parsed.otMultiplier,
        workDays: parsed.workDays,
        officeLat: parsed.officeLat || null,
        officeLng: parsed.officeLng || null,
        geofenceRadiusM: parsed.geofenceRadiusM,
        isActive: parsed.isActive ?? true,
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
    await prisma.workShift.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບກະເຮັດວຽກທີ່ມີພະນັກງານໃຊ້ຢູ່ໄດ້" }, { status: 400 });
  }
}
