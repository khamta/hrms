import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(["SSO", "ALLOWANCE", "MEDICAL", "BONUS", "LOAN_FUND", "EDUCATION", "CUSTOM"]).default("ALLOWANCE"),
  calcMode: z.enum(["FIXED_MONTHLY", "PERCENT_SALARY", "PER_DAY_WORKED", "CLAIM_BASED"]).default("FIXED_MONTHLY"),
  defaultAmount: z.coerce.number().min(0).default(0),
  maxAnnualLimit: z.coerce.number().min(0).default(0),
  eligibilityMonths: z.coerce.number().int().min(0).default(0),
  includeInPayroll: z.boolean().optional(),
  isDeduction: z.boolean().optional(),
  requireReceipt: z.boolean().optional(),
  isActive: z.boolean().optional(),
  description: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.welfareType.findMany({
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
    const created = await prisma.welfareType.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        category: parsed.category,
        calcMode: parsed.calcMode,
        defaultAmount: parsed.defaultAmount,
        maxAnnualLimit: parsed.maxAnnualLimit,
        eligibilityMonths: parsed.eligibilityMonths,
        includeInPayroll: parsed.includeInPayroll ?? true,
        isDeduction: parsed.isDeduction ?? false,
        requireReceipt: parsed.requireReceipt ?? false,
        isActive: parsed.isActive ?? true,
        description: parsed.description || null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "WelfareType",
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
    const updated = await prisma.welfareType.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        name: parsed.name.trim(),
        category: parsed.category,
        calcMode: parsed.calcMode,
        defaultAmount: parsed.defaultAmount,
        maxAnnualLimit: parsed.maxAnnualLimit,
        eligibilityMonths: parsed.eligibilityMonths,
        includeInPayroll: parsed.includeInPayroll ?? true,
        isDeduction: parsed.isDeduction ?? false,
        requireReceipt: parsed.requireReceipt ?? false,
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
    await prisma.welfareType.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "ບໍ່ສາມາດລຶບປະເພດສະຫວັດດີການທີ່ມີການນຳໃຊ້ຢູ່ໄດ້" }, { status: 400 });
  }
}
