import { describe, expect, it } from "bun:test";
import {
  calculateDistanceMeters,
  evaluateScanZones,
  parseCoordinatesInput,
  computeAttendanceMetrics,
  calculateLeaveWorkingDays,
  calculateOtAmount,
  calculatePayrollLine,
  computeLaoIncomeTax,
  calculateKpiScoreAndGrade,
} from "../src/lib/hrm-calc";
import { commonDict } from "../src/i18n/dict";

describe("HRMS Core Calculation Engine", () => {
  it("calculates Haversine GPS distance accurately for geofencing", () => {
    const samePoint = calculateDistanceMeters(17.9757, 102.6331, 17.9757, 102.6331);
    expect(samePoint).toBe(0);

    const nearby = calculateDistanceMeters(17.9757, 102.6331, 17.9765, 102.6331);
    expect(nearby).toBeGreaterThan(70);
    expect(nearby).toBeLessThan(110);
  });

  it("computes on-time, late, and worked hours correctly", () => {
    const onTime = computeAttendanceMetrics({
      shiftStart: "08:00",
      shiftEnd: "17:00",
      breakMinutes: 60,
      lateGraceMinutes: 15,
      earlyLeaveMinutes: 15,
      checkInAt: new Date("2026-12-14T08:10:00"),
      checkOutAt: new Date("2026-12-14T17:00:00"),
    });
    expect(onTime.status).toBe("ON_TIME");
    expect(onTime.lateMinutes).toBe(0);
    expect(onTime.workedHours).toBeCloseTo(7.83, 1);

    const late = computeAttendanceMetrics({
      shiftStart: "08:00",
      shiftEnd: "17:00",
      breakMinutes: 60,
      lateGraceMinutes: 15,
      earlyLeaveMinutes: 15,
      checkInAt: new Date("2026-12-14T08:30:00"),
      checkOutAt: new Date("2026-12-14T17:00:00"),
    });
    expect(late.status).toBe("LATE");
    expect(late.lateMinutes).toBe(30);
  });

  it("calculates leave working days excluding weekends and public holidays", () => {
    // Mon 2026-04-13 to Fri 2026-04-17 with Lao New Year holidays Apr 14-16
    const days = calculateLeaveWorkingDays(
      new Date("2026-04-13"),
      new Date("2026-04-17"),
      "1,2,3,4,5",
      ["2026-04-14", "2026-04-15", "2026-04-16"]
    );
    expect(days).toBe(2);
  });

  it("calculates OT amount and monthly payroll net salary accurately", () => {
    const ot = calculateOtAmount(8800000, 4, 1.5);
    expect(ot).toBe(300000);

    expect(computeLaoIncomeTax(1200000)).toBe(0);
    expect(computeLaoIncomeTax(6000000)).toBe(285000);

    const payroll = calculatePayrollLine({
      baseSalary: 6500000,
      otAmount: 200000,
      welfareAllowance: 600000,
      welfareClaims: 450000,
      bonusAmount: 400000,
      lateMinutes: 0,
      unpaidLeaveDays: 0,
      ssoDeduction: 357500,
    });
    expect(payroll.grossSalary).toBe(8150000);
    expect(payroll.netSalary).toBe(payroll.grossSalary - payroll.totalDeductions);
    expect(payroll.netSalary).toBeGreaterThan(7000000);
  });

  it("calculates weighted KPI score and letter grade", () => {
    const res = calculateKpiScoreAndGrade([
      { weightPercent: 40, maxScore: 100, score: 90 },
      { weightPercent: 60, maxScore: 100, score: 85 },
    ]);
    expect(res.totalScore).toBe(87);
    expect(res.grade).toBe("A");
  });

  it("maintains full i18n key parity across lo, th, en, zh", () => {
    const baseKeys = Object.keys(commonDict.lo).sort();
    expect(Object.keys(commonDict.th).sort()).toEqual(baseKeys);
    expect(Object.keys(commonDict.en).sort()).toEqual(baseKeys);
    expect(Object.keys(commonDict.zh).sort()).toEqual(baseKeys);
  });

  it("evaluates multi-zone geofence matching and parses Google Maps coordinates", () => {
    const zones = [
      { id: "z1", name: "HQ Vientiane", latitude: 17.9757, longitude: 102.6331, radiusM: 300 },
      { id: "z2", name: "Branch KM", latitude: 17.4088, longitude: 104.8264, radiusM: 500 },
    ];

    const insideHq = evaluateScanZones(17.976, 102.6332, zones);
    expect(insideHq.allowed).toBe(true);
    expect(insideHq.matchedZone?.id).toBe("z1");

    const insideBranch = evaluateScanZones(17.409, 104.8265, zones);
    expect(insideBranch.allowed).toBe(true);
    expect(insideBranch.matchedZone?.id).toBe("z2");

    const outside = evaluateScanZones(18.5, 103.0, zones);
    expect(outside.allowed).toBe(false);
    expect(outside.matchedZone).toBe(null);
    expect(outside.nearestZone?.id).toBe("z1");

    expect(parseCoordinatesInput("17.9757, 102.6331")).toEqual({
      lat: 17.9757,
      lng: 102.6331,
    });
    expect(
      parseCoordinatesInput("https://www.google.com/maps/@17.9757,102.6331,17z")
    ).toEqual({
      lat: 17.9757,
      lng: 102.6331,
    });
    expect(
      parseCoordinatesInput("https://maps.google.com/place/foo!3d17.4088!4d104.8264")
    ).toEqual({
      lat: 17.4088,
      lng: 104.8264,
    });
  });
});
