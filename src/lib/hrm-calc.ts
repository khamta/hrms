import type { AttendanceStatus } from "@prisma/client";

/**
 * Calculate Haversine distance in meters between two GPS coordinates.
 */
export function calculateDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export interface GeoZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusM: number;
}

/**
 * Evaluate GPS coordinates against one or more allowed scan zones.
 * Succeeds if the point falls within ANY configured zone radius.
 */
export function evaluateScanZones(
  lat: number,
  lng: number,
  zones: GeoZone[]
): {
  allowed: boolean;
  matchedZone: GeoZone | null;
  nearestZone: GeoZone | null;
  distanceM: number | null;
} {
  if (zones.length === 0) {
    return { allowed: true, matchedZone: null, nearestZone: null, distanceM: null };
  }

  let matchedZone: GeoZone | null = null;
  let matchedDist = Infinity;
  let nearestZone: GeoZone | null = null;
  let nearestDist = Infinity;

  for (const zone of zones) {
    const dist = calculateDistanceMeters(lat, lng, zone.latitude, zone.longitude);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearestZone = zone;
    }
    if (dist <= zone.radiusM && dist < matchedDist) {
      matchedDist = dist;
      matchedZone = zone;
    }
  }

  if (matchedZone) {
    return {
      allowed: true,
      matchedZone,
      nearestZone,
      distanceM: matchedDist,
    };
  }

  return {
    allowed: false,
    matchedZone: null,
    nearestZone,
    distanceM: nearestDist === Infinity ? null : nearestDist,
  };
}

/**
 * Parse a "lat, lng" string or Google Maps URL into numeric coordinates.
 */
export function parseCoordinatesInput(raw: string): { lat: number; lng: number } | null {
  const text = raw.trim();
  if (!text) return null;

  // Match Google Maps !3dLAT!4dLNG
  const bangMatch = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (bangMatch) {
    const lat = Number(bangMatch[1]);
    const lng = Number(bangMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  // Match @LAT,LNG or q=LAT,LNG or plain "LAT, LNG"
  const pairMatch = text.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (pairMatch) {
    const lat = Number(pairMatch[1]);
    const lng = Number(pairMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  return null;
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Parse "HH:MM" string to total minutes from midnight.
 */
export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((v) => Number(v) || 0);
  return h * 60 + m;
}

/**
 * Compute attendance metrics (late minutes, early leave minutes, worked hours, status).
 */
export function computeAttendanceMetrics(params: {
  shiftStart: string;
  shiftEnd: string;
  breakMinutes: number;
  lateGraceMinutes: number;
  earlyLeaveMinutes: number;
  checkInAt?: Date | null;
  checkOutAt?: Date | null;
}): {
  lateMinutes: number;
  earlyLeaveMinutes: number;
  workedHours: number;
  status: AttendanceStatus;
} {
  const startMin = parseTimeToMinutes(params.shiftStart);
  const endMin = parseTimeToMinutes(params.shiftEnd);

  let lateMinutes = 0;
  let earlyLeave = 0;
  let workedHours = 0;

  if (params.checkInAt) {
    const inMin = params.checkInAt.getHours() * 60 + params.checkInAt.getMinutes();
    if (inMin > startMin + params.lateGraceMinutes) {
      lateMinutes = inMin - startMin;
    }
  }

  if (params.checkOutAt) {
    const outMin = params.checkOutAt.getHours() * 60 + params.checkOutAt.getMinutes();
    if (outMin < endMin - params.earlyLeaveMinutes) {
      earlyLeave = endMin - outMin;
    }
  }

  if (params.checkInAt && params.checkOutAt) {
    const diffMin = Math.max(
      0,
      (params.checkOutAt.getTime() - params.checkInAt.getTime()) / 60000 -
        params.breakMinutes
    );
    workedHours = Math.round((diffMin / 60) * 100) / 100;
  }

  let status: AttendanceStatus = "ON_TIME";
  if (!params.checkInAt && !params.checkOutAt) {
    status = "ABSENT";
  } else if (lateMinutes > 0 && earlyLeave > 0) {
    status = "LATE_AND_EARLY";
  } else if (lateMinutes > 0) {
    status = "LATE";
  } else if (earlyLeave > 0) {
    status = "EARLY_LEAVE";
  }

  return { lateMinutes, earlyLeaveMinutes: earlyLeave, workedHours, status };
}

/**
 * Calculate working days between startDate and endDate (inclusive),
 * excluding non-workdays (based on shift workDays "1,2,3,4,5") and public holidays.
 */
export function calculateLeaveWorkingDays(
  startDate: Date,
  endDate: Date,
  workDaysStr = "1,2,3,4,5",
  holidayIsoDates: string[] = []
): number {
  const workDaysSet = new Set(
    workDaysStr
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => n >= 1 && n <= 7)
  );
  const holidaySet = new Set(holidayIsoDates);

  const cur = new Date(startDate);
  cur.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  if (end < cur) return 0;

  let days = 0;
  while (cur <= end) {
    const jsDay = cur.getDay(); // 0=Sun..6=Sat
    const isoDay = jsDay === 0 ? 7 : jsDay; // 1=Mon..7=Sun
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, "0");
    const d = String(cur.getDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;

    if (workDaysSet.has(isoDay) && !holidaySet.has(iso)) {
      days += 1;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

/**
 * Calculate OT amount based on base monthly salary (standard 22 days x 8h = 176h/month).
 */
export function calculateOtAmount(
  baseSalary: number,
  hours: number,
  multiplier: number
): number {
  const hourlyRate = baseSalary / 176;
  return Math.round(hourlyRate * hours * multiplier);
}

/**
 * Calculate employee payroll totals.
 */
export function calculatePayrollLine(params: {
  baseSalary: number;
  otAmount: number;
  welfareAllowance: number;
  welfareClaims: number;
  bonusAmount: number;
  lateMinutes: number;
  unpaidLeaveDays: number;
  ssoDeduction: number;
  taxDeduction?: number;
  otherDeduction?: number;
}) {
  const dailyRate = params.baseSalary / 22;
  const minuteRate = params.baseSalary / (22 * 8 * 60);
  const lateDeduction = Math.round(params.lateMinutes * minuteRate);
  const unpaidLeaveDeduction = Math.round(params.unpaidLeaveDays * dailyRate);

  const grossSalary = Math.round(
    params.baseSalary +
      params.otAmount +
      params.welfareAllowance +
      params.welfareClaims +
      params.bonusAmount
  );

  // Lao progressive income tax simplified estimate if not explicitly provided
  const taxDeduction =
    params.taxDeduction !== undefined
      ? Math.round(params.taxDeduction)
      : computeLaoIncomeTax(Math.max(0, grossSalary - params.ssoDeduction));

  const otherDeduction = Math.round(params.otherDeduction ?? 0);
  const totalDeductions = Math.round(
    lateDeduction +
      unpaidLeaveDeduction +
      params.ssoDeduction +
      taxDeduction +
      otherDeduction
  );
  const netSalary = Math.max(0, grossSalary - totalDeductions);

  return {
    lateDeduction,
    unpaidLeaveDeduction,
    taxDeduction,
    otherDeduction,
    grossSalary,
    totalDeductions,
    netSalary,
  };
}

/**
 * Simplified Lao personal income tax brackets (LAK / month).
 */
export function computeLaoIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 1300000) return 0;
  let tax = 0;
  const brackets: Array<[number, number, number]> = [
    [1300000, 5000000, 0.05],
    [5000000, 15000000, 0.1],
    [15000000, 25000000, 0.15],
    [25000000, 65000000, 0.2],
    [65000000, Infinity, 0.25],
  ];
  for (const [low, high, rate] of brackets) {
    if (taxableIncome > low) {
      const amount = Math.min(taxableIncome, high) - low;
      tax += amount * rate;
    }
  }
  return Math.round(tax);
}

/**
 * Calculate weighted KPI total score (0-100) and grade (A, B+, B, C+, C, D, F).
 */
export function calculateKpiScoreAndGrade(
  items: Array<{ weightPercent: number; maxScore: number; score: number }>
): { totalScore: number; grade: string } {
  if (items.length === 0) return { totalScore: 0, grade: "F" };
  let totalWeight = 0;
  let weightedSum = 0;

  for (const item of items) {
    const ratio = item.maxScore > 0 ? Math.min(item.score / item.maxScore, 1) : 0;
    weightedSum += ratio * item.weightPercent;
    totalWeight += item.weightPercent;
  }

  const normalized =
    totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100 * 100) / 100 : 0;

  let grade = "F";
  if (normalized >= 85) grade = "A";
  else if (normalized >= 80) grade = "B+";
  else if (normalized >= 75) grade = "B";
  else if (normalized >= 70) grade = "C+";
  else if (normalized >= 60) grade = "C";
  else if (normalized >= 50) grade = "D";

  return { totalScore: normalized, grade };
}
