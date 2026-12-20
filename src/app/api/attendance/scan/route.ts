import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getActiveOrganization } from "@/lib/org";
import {
  computeAttendanceMetrics,
  evaluateScanZones,
  type GeoZone,
} from "@/lib/hrm-calc";
import { logAudit } from "@/lib/audit";

const scanSchema = z.object({
  method: z.enum(["QR_BARCODE", "GPS_PHOTO", "KIOSK_PIN"]),
  action: z.enum(["AUTO", "CHECK_IN", "CHECK_OUT"]).default("AUTO"),
  qrOrCode: z.string().optional(),
  kioskPin: z.string().optional(),
  employeeId: z.string().optional(),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
  photoDataUrl: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

async function resolveLoggedInEmployee(
  sessionUser: { id?: string; email?: string | null; employeeId?: string | null } | undefined,
  orgId?: string
) {
  if (!sessionUser) return null;
  if (sessionUser.employeeId) {
    const byId = await prisma.employee.findUnique({
      where: { id: sessionUser.employeeId },
      include: { shift: true, department: true, organization: true },
    });
    if (byId && byId.status === "ACTIVE") return byId;
  }
  return prisma.employee.findFirst({
    where: {
      status: "ACTIVE",
      OR: [
        ...(sessionUser.id ? [{ userId: sessionUser.id }] : []),
        ...(sessionUser.email && orgId
          ? [{ organizationId: orgId, email: { equals: sessionUser.email, mode: "insensitive" as const } }]
          : []),
      ],
    },
    include: { shift: true, department: true, organization: true },
  });
}

export async function POST(req: Request) {
  try {
    const parsed = scanSchema.parse(await req.json());
    const session = await auth();
    const org = await getActiveOrganization(session?.user?.organizationId);
    const loggedInEmp = await resolveLoggedInEmployee(session?.user, org?.id);
    const isPrivileged =
      session?.user?.role === "ADMIN" || session?.user?.role === "MANAGER";

    // Resolve employee by QR/code, Kiosk PIN, or logged-in employee automatically
    let employee = null;

    if (parsed.method === "QR_BARCODE") {
      const token = (parsed.qrOrCode ?? "").trim();
      if (!token && loggedInEmp) {
        employee = loggedInEmp;
      } else if (!token) {
        return NextResponse.json(
          { error: "ກະລຸນາສະແກນ QR Code ຫຼື ໃສ່ລະຫັດພະນັກງານ" },
          { status: 400 }
        );
      } else {
        employee = await prisma.employee.findFirst({
          where: {
            status: "ACTIVE",
            OR: [
              { qrToken: token },
              { code: { equals: token, mode: "insensitive" } },
            ],
          },
          include: { shift: true, department: true, organization: true },
        });
      }
    } else if (parsed.method === "KIOSK_PIN") {
      const code = (parsed.qrOrCode ?? "").trim();
      const pin = (parsed.kioskPin ?? "").trim();

      if (!code && loggedInEmp) {
        // Logged-in user using auto-filled PIN mode
        if (pin && loggedInEmp.kioskPin !== pin) {
          return NextResponse.json(
            { error: "ລະຫັດ PIN ບໍ່ຖືກຕ້ອງ" },
            { status: 400 }
          );
        }
        employee = loggedInEmp;
      } else if (!code || !pin) {
        return NextResponse.json(
          { error: "ກະລຸນາໃສ່ລະຫັດພະນັກງານ ແລະ PIN" },
          { status: 400 }
        );
      } else {
        employee = await prisma.employee.findFirst({
          where: {
            status: "ACTIVE",
            OR: [
              { code: { equals: code, mode: "insensitive" } },
              { qrToken: code },
            ],
            kioskPin: pin,
          },
          include: { shift: true, department: true, organization: true },
        });
      }
    } else {
      // GPS_PHOTO
      const targetId =
        isPrivileged && parsed.employeeId
          ? parsed.employeeId
          : loggedInEmp?.id || parsed.employeeId;

      if (!targetId) {
        return NextResponse.json(
          { error: "ບໍ່ພົບຂໍ້ມູນພະນັກງານທີ່ເຊື່ອມກັບບັນຊີນີ້" },
          { status: 400 }
        );
      }
      employee =
        loggedInEmp && loggedInEmp.id === targetId
          ? loggedInEmp
          : await prisma.employee.findUnique({
              where: { id: targetId },
              include: { shift: true, department: true, organization: true },
            });
    }

    if (!employee) {
      return NextResponse.json(
        { error: "ບໍ່ພົບຂໍ້ມູນພະນັກງານ ຫຼື ລະຫັດ PIN/QR ບໍ່ຖືກຕ້ອງ" },
        { status: 404 }
      );
    }

    // Load Admin-configured active Scan Zones for this organization (with fallback to shift/org coords)
    const dbZones = await prisma.scanZone.findMany({
      where: { organizationId: employee.organizationId, isActive: true },
      orderBy: { code: "asc" },
    });

    const activeZones: GeoZone[] =
      dbZones.length > 0
        ? dbZones.map((z) => ({
            id: z.id,
            name: z.name,
            latitude: z.latitude,
            longitude: z.longitude,
            radiusM: z.radiusM,
          }))
        : (() => {
            const refLat =
              employee.shift.officeLat ??
              employee.organization.officeLat ??
              org?.officeLat;
            const refLng =
              employee.shift.officeLng ??
              employee.organization.officeLng ??
              org?.officeLng;
            const maxRadius =
              employee.shift.geofenceRadiusM ||
              employee.organization.geofenceRadiusM ||
              300;
            if (refLat != null && refLng != null) {
              return [
                {
                  id: `fallback-${employee.organizationId}`,
                  name: employee.organization.nameLo,
                  latitude: refLat,
                  longitude: refLng,
                  radiusM: maxRadius,
                },
              ];
            }
            return [];
          })();

    let distanceM: number | null = null;
    let matchedZoneName: string | null = null;

    if (parsed.method === "GPS_PHOTO") {
      const photo = (parsed.photoDataUrl ?? "").trim();
      if (!photo || !photo.startsWith("data:image/")) {
        return NextResponse.json(
          {
            error: "ກະລຸນາຖ່າຍຮູບຢືນຢັນຕົວຕົນກ່ອນບັນທຶກການສະແກນແບບ GPS",
          },
          { status: 400 }
        );
      }
    }

    if (parsed.method === "GPS_PHOTO" && activeZones.length > 0) {
      if (parsed.lat == null || parsed.lng == null) {
        return NextResponse.json(
          {
            error:
              "ກະລຸນາດຶງພິກັດ GPS ກ່ອນຢືນຢັນ (ເພື່ອກວດສອບພື້ນທີ່ສະແກນທີ່ Admin ກຳນົດ)",
          },
          { status: 400 }
        );
      }

      const geoResult = evaluateScanZones(parsed.lat, parsed.lng, activeZones);
      distanceM = geoResult.distanceM;

      if (!geoResult.allowed) {
        const nearest = geoResult.nearestZone;
        return NextResponse.json(
          {
            error: nearest
              ? `ທ່ານຢູ່ນອກພື້ນທີ່ສະແກນ (ໃກ້ສຸດ: ${nearest.name} ຫ່າງ ${geoResult.distanceM}m, ອະນຸຍາດບໍ່ເກີນ ${nearest.radiusM}m)`
              : `ພິກັດ GPS ຢູ່ນອກຂອບເຂດພື້ນທີ່ສະແກນ`,
            distanceM: geoResult.distanceM,
            nearestZone: nearest?.name ?? null,
            maxRadius: nearest?.radiusM ?? null,
          },
          { status: 400 }
        );
      }
      matchedZoneName = geoResult.matchedZone?.name ?? null;
    } else if (parsed.lat != null && parsed.lng != null && activeZones.length > 0) {
      // Opportunistically record distance/zone if coordinates were supplied
      const geoResult = evaluateScanZones(parsed.lat, parsed.lng, activeZones);
      distanceM = geoResult.distanceM;
      matchedZoneName = geoResult.matchedZone?.name ?? null;
    }

    const now = new Date();
    const workDate = new Date(now);
    workDate.setHours(0, 0, 0, 0);

    const existing = await prisma.attendanceRecord.findUnique({
      where: { employeeId_workDate: { employeeId: employee.id, workDate } },
    });

    const isCheckOut =
      parsed.action === "CHECK_OUT" ||
      (parsed.action === "AUTO" && Boolean(existing?.checkInAt));

    const nextCheckIn = isCheckOut ? existing?.checkInAt ?? now : now;
    const nextCheckOut = isCheckOut ? now : existing?.checkOutAt ?? null;

    const metrics = computeAttendanceMetrics({
      shiftStart: employee.shift.startTime,
      shiftEnd: employee.shift.endTime,
      breakMinutes: employee.shift.breakMinutes,
      lateGraceMinutes: employee.shift.lateGraceMinutes,
      earlyLeaveMinutes: employee.shift.earlyLeaveMinutes,
      checkInAt: nextCheckIn,
      checkOutAt: nextCheckOut,
    });

    const record = await prisma.attendanceRecord.upsert({
      where: { employeeId_workDate: { employeeId: employee.id, workDate } },
      update: {
        checkInAt: nextCheckIn,
        checkOutAt: nextCheckOut,
        checkInMethod: existing?.checkInMethod ?? parsed.method,
        checkOutMethod: isCheckOut ? parsed.method : existing?.checkOutMethod,
        checkOutLat: isCheckOut ? parsed.lat ?? null : existing?.checkOutLat,
        checkOutLng: isCheckOut ? parsed.lng ?? null : existing?.checkOutLng,
        checkOutZoneName: isCheckOut
          ? matchedZoneName
          : existing?.checkOutZoneName,
        checkOutPhoto: isCheckOut
          ? parsed.photoDataUrl ?? null
          : existing?.checkOutPhoto,
        status: metrics.status,
        lateMinutes: metrics.lateMinutes,
        earlyLeaveMinutes: metrics.earlyLeaveMinutes,
        workedHours: metrics.workedHours,
        note: parsed.note ?? existing?.note,
      },
      create: {
        organizationId: employee.organizationId,
        employeeId: employee.id,
        shiftId: employee.shiftId,
        workDate,
        checkInAt: nextCheckIn,
        checkOutAt: nextCheckOut,
        checkInMethod: parsed.method,
        checkOutMethod: isCheckOut ? parsed.method : null,
        checkInLat: parsed.lat ?? null,
        checkInLng: parsed.lng ?? null,
        checkInDistanceM: distanceM,
        checkInZoneName: matchedZoneName,
        checkOutZoneName: isCheckOut ? matchedZoneName : null,
        checkInPhoto: parsed.photoDataUrl ?? null,
        status: metrics.status,
        lateMinutes: metrics.lateMinutes,
        earlyLeaveMinutes: metrics.earlyLeaveMinutes,
        workedHours: metrics.workedHours,
        note: parsed.note ?? null,
      },
      include: {
        employee: { include: { department: true, position: true } },
        shift: true,
      },
    });

    await logAudit({
      organizationId: employee.organizationId,
      userId: session?.user?.id ?? null,
      action: isCheckOut ? "CHECK_OUT" : "CHECK_IN",
      entity: "AttendanceRecord",
      entityId: record.id,
      details: {
        employeeCode: employee.code,
        method: parsed.method,
        status: metrics.status,
        lateMinutes: metrics.lateMinutes,
        distanceM,
        zoneName: matchedZoneName,
      },
    });

    return NextResponse.json({
      actionType: isCheckOut ? "CHECK_OUT" : "CHECK_IN",
      zoneName: matchedZoneName,
      distanceM,
      message: isCheckOut
        ? `ບັນທຶກເວລາອອກວຽກສຳເລັດ: ${employee.firstName} ${employee.lastName}`
        : `ບັນທຶກເວລາເຂົ້າວຽກສຳເລັດ: ${employee.firstName} ${employee.lastName}`,
      data: record,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
