import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { computeAttendanceMetrics } from "@/lib/hrm-calc";
import { logAudit } from "@/lib/audit";

const manualSchema = z.object({
  employeeId: z.string().min(1),
  workDate: z.string().min(8),
  checkInTime: z.string().optional().nullable(), // "08:05"
  checkOutTime: z.string().optional().nullable(), // "17:05"
  note: z.string().optional().nullable(),
});

const importSchema = z.object({
  csvText: z.string().min(5),
});

export async function GET(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  const url = new URL(req.url);
  const month = url.searchParams.get("month"); // YYYY-MM

  const where: Record<string, unknown> = { organizationId: authRes.org.id };
  if (authRes.user.role === "EMPLOYEE" && authRes.user.employeeId) {
    where.employeeId = authRes.user.employeeId;
  }
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split("-").map(Number);
    where.workDate = {
      gte: new Date(y, m - 1, 1),
      lt: new Date(y, m, 1),
    };
  }

  const data = await prisma.attendanceRecord.findMany({
    where,
    include: {
      employee: { include: { department: true, position: true } },
      shift: true,
    },
    orderBy: [{ workDate: "desc" }, { checkInAt: "desc" }],
    take: 250,
  });
  return NextResponse.json({ data });
}

// HR Manual Entry / Adjustment
export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = manualSchema.parse(await req.json());
    const emp = await prisma.employee.findUnique({
      where: { id: parsed.employeeId },
      include: { shift: true },
    });
    if (!emp) return NextResponse.json({ error: "Employee not found" }, { status: 404 });

    const workDate = new Date(parsed.workDate);
    workDate.setHours(0, 0, 0, 0);

    const buildDateTime = (t?: string | null) => {
      if (!t) return null;
      const [h, m] = t.split(":").map(Number);
      const d = new Date(workDate);
      d.setHours(h || 0, m || 0, 0, 0);
      return d;
    };

    const checkInAt = buildDateTime(parsed.checkInTime);
    const checkOutAt = buildDateTime(parsed.checkOutTime);

    const metrics = computeAttendanceMetrics({
      shiftStart: emp.shift.startTime,
      shiftEnd: emp.shift.endTime,
      breakMinutes: emp.shift.breakMinutes,
      lateGraceMinutes: emp.shift.lateGraceMinutes,
      earlyLeaveMinutes: emp.shift.earlyLeaveMinutes,
      checkInAt,
      checkOutAt,
    });

    const record = await prisma.attendanceRecord.upsert({
      where: { employeeId_workDate: { employeeId: emp.id, workDate } },
      update: {
        checkInAt,
        checkOutAt,
        checkInMethod: "MANUAL_HR",
        checkOutMethod: checkOutAt ? "MANUAL_HR" : null,
        status: metrics.status,
        lateMinutes: metrics.lateMinutes,
        earlyLeaveMinutes: metrics.earlyLeaveMinutes,
        workedHours: metrics.workedHours,
        note: parsed.note ?? "HR Manual Entry",
        adjustedById: authRes.user.id,
      },
      create: {
        organizationId: emp.organizationId,
        employeeId: emp.id,
        shiftId: emp.shiftId,
        workDate,
        checkInAt,
        checkOutAt,
        checkInMethod: "MANUAL_HR",
        checkOutMethod: checkOutAt ? "MANUAL_HR" : null,
        status: metrics.status,
        lateMinutes: metrics.lateMinutes,
        earlyLeaveMinutes: metrics.earlyLeaveMinutes,
        workedHours: metrics.workedHours,
        note: parsed.note ?? "HR Manual Entry",
        adjustedById: authRes.user.id,
      },
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "MANUAL_ATTENDANCE",
      entity: "AttendanceRecord",
      entityId: record.id,
      details: { employeeCode: emp.code, workDate: parsed.workDate, note: parsed.note },
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

// Bulk CSV Import from Fingerprint / Face Recognition Device
// Format: employeeCode,YYYY-MM-DD,HH:MM,HH:MM
export async function PUT(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;
  try {
    const { csvText } = importSchema.parse(await req.json());
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.toLowerCase().startsWith("code") && !l.toLowerCase().startsWith("employee"));

    const employees = await prisma.employee.findMany({
      where: { organizationId: authRes.org.id },
      include: { shift: true },
    });
    const empByCode = new Map(employees.map((e) => [e.code.toUpperCase(), e]));

    let imported = 0;
    const errors: string[] = [];

    for (const line of lines) {
      const [rawCode, rawDate, rawIn, rawOut] = line.split(",").map((s) => s?.trim());
      const emp = empByCode.get((rawCode ?? "").toUpperCase());
      if (!emp || !rawDate) {
        errors.push(`ຂ້າມແຖວບໍ່ຖືກຕ້ອງ: ${line}`);
        continue;
      }

      const workDate = new Date(rawDate);
      if (Number.isNaN(workDate.getTime())) {
        errors.push(`ວັນທີບໍ່ຖືກຕ້ອງ: ${line}`);
        continue;
      }
      workDate.setHours(0, 0, 0, 0);

      const mkTime = (hhmm?: string) => {
        if (!hhmm || !hhmm.includes(":")) return null;
        const [h, m] = hhmm.split(":").map(Number);
        const dt = new Date(workDate);
        dt.setHours(h || 0, m || 0, 0, 0);
        return dt;
      };

      const checkInAt = mkTime(rawIn);
      const checkOutAt = mkTime(rawOut);
      const metrics = computeAttendanceMetrics({
        shiftStart: emp.shift.startTime,
        shiftEnd: emp.shift.endTime,
        breakMinutes: emp.shift.breakMinutes,
        lateGraceMinutes: emp.shift.lateGraceMinutes,
        earlyLeaveMinutes: emp.shift.earlyLeaveMinutes,
        checkInAt,
        checkOutAt,
      });

      await prisma.attendanceRecord.upsert({
        where: { employeeId_workDate: { employeeId: emp.id, workDate } },
        update: {
          checkInAt,
          checkOutAt,
          checkInMethod: "DEVICE_IMPORT",
          checkOutMethod: checkOutAt ? "DEVICE_IMPORT" : null,
          status: metrics.status,
          lateMinutes: metrics.lateMinutes,
          earlyLeaveMinutes: metrics.earlyLeaveMinutes,
          workedHours: metrics.workedHours,
          note: "Imported from Biometric Device CSV",
        },
        create: {
          organizationId: authRes.org.id,
          employeeId: emp.id,
          shiftId: emp.shiftId,
          workDate,
          checkInAt,
          checkOutAt,
          checkInMethod: "DEVICE_IMPORT",
          checkOutMethod: checkOutAt ? "DEVICE_IMPORT" : null,
          status: metrics.status,
          lateMinutes: metrics.lateMinutes,
          earlyLeaveMinutes: metrics.earlyLeaveMinutes,
          workedHours: metrics.workedHours,
          note: "Imported from Biometric Device CSV",
        },
      });
      imported++;
    }

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "IMPORT_ATTENDANCE_CSV",
      entity: "AttendanceRecord",
      details: { imported, errorCount: errors.length },
    });

    return NextResponse.json({ imported, errors });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
