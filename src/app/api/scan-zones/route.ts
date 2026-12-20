import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const scanZoneSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(1, "ກະລຸນາໃສ່ລະຫັດພື້ນທີ່"),
  name: z.string().min(1, "ກະລຸນາໃສ່ຊື່ພື້ນທີ່ສະແກນ"),
  description: z.string().optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  radiusM: z.coerce.number().int().min(10).max(20000).default(300),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  const zones = await prisma.scanZone.findMany({
    where: { organizationId: authRes.org.id },
    orderBy: [{ isActive: "desc" }, { code: "asc" }],
  });

  return NextResponse.json({
    data: zones,
    organization: {
      id: authRes.org.id,
      nameLo: authRes.org.nameLo,
      officeLat: authRes.org.officeLat,
      officeLng: authRes.org.officeLng,
      geofenceRadiusM: authRes.org.geofenceRadiusM,
    },
  });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  try {
    const parsed = scanZoneSchema.parse(await req.json());
    const created = await prisma.scanZone.create({
      data: {
        organizationId: authRes.org.id,
        code: parsed.code.trim().toUpperCase(),
        name: parsed.name.trim(),
        description: parsed.description?.trim() || null,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        radiusM: parsed.radiusM,
        isActive: parsed.isActive ?? true,
      },
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "ScanZone",
      entityId: created.id,
      details: {
        code: created.code,
        name: created.name,
        latitude: created.latitude,
        longitude: created.longitude,
        radiusM: created.radiusM,
      },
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
    const parsed = scanZoneSchema.parse(await req.json());
    if (!parsed.id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const existing = await prisma.scanZone.findFirst({
      where: { id: parsed.id, organizationId: authRes.org.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "ບໍ່ພົບພື້ນທີ່ສະແກນ" }, { status: 404 });
    }

    const updated = await prisma.scanZone.update({
      where: { id: parsed.id },
      data: {
        code: parsed.code.trim().toUpperCase(),
        name: parsed.name.trim(),
        description: parsed.description?.trim() || null,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        radiusM: parsed.radiusM,
        isActive: parsed.isActive ?? existing.isActive,
      },
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "UPDATE",
      entity: "ScanZone",
      entityId: updated.id,
      details: {
        code: updated.code,
        name: updated.name,
        latitude: updated.latitude,
        longitude: updated.longitude,
        radiusM: updated.radiusM,
        isActive: updated.isActive,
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
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const existing = await prisma.scanZone.findFirst({
    where: { id, organizationId: authRes.org.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "ບໍ່ພົບພື້ນທີ່ສະແກນ" }, { status: 404 });
  }

  await prisma.scanZone.delete({ where: { id } });

  await logAudit({
    organizationId: authRes.org.id,
    userId: authRes.user.id,
    action: "DELETE",
    entity: "ScanZone",
    entityId: id,
    details: { code: existing.code, name: existing.name },
  });

  return NextResponse.json({ ok: true });
}
