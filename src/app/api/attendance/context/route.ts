import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  const { user, org } = authRes;

  // Resolve logged-in user's linked employee (by employeeId, userId, or email)
  let myEmployee = user.employeeId
    ? await prisma.employee.findUnique({
        where: { id: user.employeeId },
        include: {
          department: { select: { id: true, name: true } },
          position: { select: { id: true, name: true } },
          shift: {
            select: {
              id: true,
              name: true,
              startTime: true,
              endTime: true,
              officeLat: true,
              officeLng: true,
              geofenceRadiusM: true,
            },
          },
        },
      })
    : null;

  if (!myEmployee) {
    myEmployee = await prisma.employee.findFirst({
      where: {
        status: "ACTIVE",
        OR: [
          { userId: user.id },
          ...(user.email
            ? [{ organizationId: org.id, email: { equals: user.email, mode: "insensitive" as const } }]
            : []),
        ],
      },
      include: {
        department: { select: { id: true, name: true } },
        position: { select: { id: true, name: true } },
        shift: {
          select: {
            id: true,
            name: true,
            startTime: true,
            endTime: true,
            officeLat: true,
            officeLng: true,
            geofenceRadiusM: true,
          },
        },
      },
    });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [todayRecord, dbZones, employees] = await Promise.all([
    myEmployee
      ? prisma.attendanceRecord.findUnique({
          where: {
            employeeId_workDate: { employeeId: myEmployee.id, workDate: today },
          },
        })
      : Promise.resolve(null),
    prisma.scanZone.findMany({
      where: { organizationId: org.id, isActive: true },
      orderBy: { code: "asc" },
    }),
    user.role === "EMPLOYEE"
      ? Promise.resolve(myEmployee ? [myEmployee] : [])
      : prisma.employee.findMany({
          where: { organizationId: org.id, status: "ACTIVE" },
          select: {
            id: true,
            code: true,
            qrToken: true,
            firstName: true,
            lastName: true,
            department: { select: { name: true } },
          },
          orderBy: { code: "asc" },
        }),
  ]);

  // Fallback to org office coordinates if no ScanZone rows exist yet
  const scanZones =
    dbZones.length > 0
      ? dbZones
      : org.officeLat != null && org.officeLng != null
        ? [
            {
              id: `org-${org.id}`,
              code: org.code,
              name: org.nameLo,
              description: org.addressLo,
              latitude: org.officeLat,
              longitude: org.officeLng,
              radiusM: org.geofenceRadiusM || 300,
              isActive: true,
            },
          ]
        : [];

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    organization: {
      id: org.id,
      code: org.code,
      nameLo: org.nameLo,
    },
    myEmployee,
    todayRecord,
    scanZones,
    employees,
  });
}
