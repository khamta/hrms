import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  holidayDate: z.string().min(8),
  isPaid: z.boolean().optional(),
  isRecurring: z.boolean().optional(),
  description: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.holiday.findMany({
    where: { organizationId: authRes.org.id },
    orderBy: { holidayDate: "asc" },
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const d = new Date(parsed.holidayDate);
    const created = await prisma.holiday.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        holidayDate: d,
        year: d.getFullYear(),
        isPaid: parsed.isPaid ?? true,
        isRecurring: parsed.isRecurring ?? true,
        description: parsed.description || null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "Holiday",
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
    const d = new Date(parsed.holidayDate);
    const updated = await prisma.holiday.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        holidayDate: d,
        year: d.getFullYear(),
        isPaid: parsed.isPaid ?? true,
        isRecurring: parsed.isRecurring ?? true,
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
  await prisma.holiday.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
