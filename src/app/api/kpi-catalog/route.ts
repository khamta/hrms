import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  catalogType: z.enum(["KPI", "TRAINING"]).default("KPI"),
  departmentId: z.string().optional().nullable(),
  weightPercent: z.coerce.number().min(0).max(100).default(20),
  maxScore: z.coerce.number().min(1).default(100),
  durationHours: z.coerce.number().int().min(0).default(8),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.kpiTrainingCatalog.findMany({
    where: { organizationId: authRes.org.id },
    include: { department: { select: { id: true, name: true } } },
    orderBy: [{ catalogType: "asc" }, { code: "asc" }],
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const created = await prisma.kpiTrainingCatalog.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        catalogType: parsed.catalogType,
        departmentId: parsed.departmentId || null,
        weightPercent: parsed.weightPercent,
        maxScore: parsed.maxScore,
        durationHours: parsed.durationHours,
        description: parsed.description || null,
        isActive: parsed.isActive ?? true,
      },
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    if (!parsed.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const updated = await prisma.kpiTrainingCatalog.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        catalogType: parsed.catalogType,
        departmentId: parsed.departmentId || null,
        weightPercent: parsed.weightPercent,
        maxScore: parsed.maxScore,
        durationHours: parsed.durationHours,
        description: parsed.description || null,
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
    await prisma.kpiTrainingCatalog.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບລາຍການທີ່ຖືກໃຊ້ໃນການປະເມີນແລ້ວໄດ້" }, { status: 400 });
  }
}
