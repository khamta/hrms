import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  nameLo: z.string().min(1),
  nameEn: z.string().min(1),
  businessType: z.string().optional().nullable(),
  addressLo: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  taxId: z.string().optional().nullable(),
  currency: z.string().default("LAK"),
  currencySymbol: z.string().default("ກີບ"),
  officeLat: z.coerce.number().optional().nullable(),
  officeLng: z.coerce.number().optional().nullable(),
  geofenceRadiusM: z.coerce.number().int().min(10).default(300),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const data = await prisma.organization.findMany({
    orderBy: [{ isDefault: "desc" }, { code: "asc" }],
  });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = schema.parse(await req.json());
    const created = await prisma.organization.create({
      data: {
        code: parsed.code.trim(),
        nameLo: parsed.nameLo.trim(),
        nameEn: parsed.nameEn.trim(),
        businessType: parsed.businessType || null,
        addressLo: parsed.addressLo || null,
        phone: parsed.phone || null,
        email: parsed.email || null,
        taxId: parsed.taxId || null,
        currency: parsed.currency,
        currencySymbol: parsed.currencySymbol,
        officeLat: parsed.officeLat || null,
        officeLng: parsed.officeLng || null,
        geofenceRadiusM: parsed.geofenceRadiusM,
        isDefault: Boolean(parsed.isDefault),
        isActive: parsed.isActive ?? true,
      },
    });
    await logAudit({
      organizationId: created.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "Organization",
      entityId: created.id,
      details: { code: created.code, nameLo: created.nameLo },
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
    const updated = await prisma.organization.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim(),
        nameLo: parsed.nameLo.trim(),
        nameEn: parsed.nameEn.trim(),
        businessType: parsed.businessType || null,
        addressLo: parsed.addressLo || null,
        phone: parsed.phone || null,
        email: parsed.email || null,
        taxId: parsed.taxId || null,
        currency: parsed.currency,
        currencySymbol: parsed.currencySymbol,
        officeLat: parsed.officeLat || null,
        officeLng: parsed.officeLng || null,
        geofenceRadiusM: parsed.geofenceRadiusM,
        isDefault: Boolean(parsed.isDefault),
        isActive: parsed.isActive ?? true,
      },
    });
    await logAudit({
      organizationId: updated.id,
      userId: authRes.user.id,
      action: "UPDATE",
      entity: "Organization",
      entityId: updated.id,
      details: { code: updated.code },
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
  const count = await prisma.organization.count();
  if (count <= 1) {
    return NextResponse.json({ error: "ຕ້ອງມີຢ່າງໜ້ອຍ 1 ອົງກອນໃນລະບົບ" }, { status: 400 });
  }
  await prisma.organization.delete({ where: { id } });
  await logAudit({
    organizationId: authRes.org.id,
    userId: authRes.user.id,
    action: "DELETE",
    entity: "Organization",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
