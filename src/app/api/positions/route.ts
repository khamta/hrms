import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  departmentId: z.string().optional().nullable(),
  level: z.string().optional().nullable(),
  minSalary: z.coerce.number().min(0).default(0),
  maxSalary: z.coerce.number().min(0).default(0),
  description: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.position.findMany({
    where: { organizationId: authRes.org.id },
    include: { department: { select: { id: true, name: true } } },
    orderBy: { code: "asc" },
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const created = await prisma.position.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        departmentId: parsed.departmentId || null,
        level: parsed.level || null,
        minSalary: parsed.minSalary,
        maxSalary: parsed.maxSalary,
        description: parsed.description || null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "Position",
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
    const updated = await prisma.position.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        departmentId: parsed.departmentId || null,
        level: parsed.level || null,
        minSalary: parsed.minSalary,
        maxSalary: parsed.maxSalary,
        description: parsed.description || null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "UPDATE",
      entity: "Position",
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
    await prisma.position.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບຕຳແໜ່ງທີ່ມີພະນັກງານໃຊ້ຢູ່ໄດ້" }, { status: 400 });
  }
}
