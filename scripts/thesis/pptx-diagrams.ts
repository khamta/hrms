import type PptxGenJS from "pptxgenjs";
import { THEME } from "./theme";

const FONT_LAO = THEME.fonts.lao;
const H = THEME.hex;

function box(
  s: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  opts?: {
    fill?: string;
    border?: string;
    color?: string;
    fontSize?: number;
    bold?: boolean;
    shape?: "roundRect" | "rect";
  }
) {
  const shape = opts?.shape ?? "roundRect";
  s.addShape(shape, {
    x,
    y,
    w,
    h,
    fill: { color: opts?.fill ?? H.white },
    line: { color: opts?.border ?? H.primary, width: 1.25 },
    ...(shape === "roundRect" ? { rectRadius: 0.08 } : {}),
  });
  s.addText(text, {
    x: x + 0.08,
    y: y + 0.04,
    w: w - 0.16,
    h: h - 0.08,
    align: "center",
    valign: "middle",
    fontFace: FONT_LAO,
    fontSize: opts?.fontSize ?? 10.5,
    bold: opts?.bold ?? false,
    color: opts?.color ?? H.neutralDark,
  });
}

function arrow(
  s: PptxGenJS.Slide,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts?: { color?: string; both?: boolean }
) {
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  s.addShape("line", {
    x,
    y,
    w: Math.max(w, 0.001),
    h: Math.max(h, 0.001),
    ...(x2 < x1 ? { flipH: true } : {}),
    ...(y2 < y1 ? { flipV: true } : {}),
    line: {
      color: opts?.color ?? H.neutralBody,
      width: 1.5,
      endArrowType: "triangle",
      ...(opts?.both ? { beginArrowType: "triangle" } : {}),
    },
  });
}

export function drawOldVsNewSlide(s: PptxGenJS.Slide) {
  s.addShape("roundRect", {
    x: 0.6,
    y: 1.35,
    w: 5.85,
    h: 5.4,
    fill: { color: H.white },
    line: { color: H.danger, width: 1.25 },
    rectRadius: 0.1,
  });
  box(s, 0.85, 1.5, 5.35, 0.48, "ລະບົບເກົ່າ (Manual / ເຈ້ຍ & Excel)", {
    fill: H.danger,
    border: H.danger,
    color: H.white,
    bold: true,
    fontSize: 12,
  });
  const oldSteps = [
    "1. ເກັບປະຫວັດພະນັກງານ/ສັນຍາໃນແຟ້ມເຈ້ຍ ຄົ້ນຫາຍາກ",
    "2. ລົງເວລາເຂົ້າ-ອອກດ້ວຍປຶ້ມ ຫຼື ດຶງຂໍ້ມູນແຍກຊ້າ",
    "3. ຂໍລາພັກ/OT/ສະຫວັດດີການດ້ວຍເຈ້ຍ ອະນຸມັດຊ້າ",
    "4. ຄິດໄລ່ Payroll & ພາສີດ້ວຍມື ມັກເກີດຂໍ້ຜິດພາດ",
    "5. ບໍ່ສາມາດສະຫຼຸບລາຍງານ ແລະ KPI ແບບ Real-time",
  ];
  oldSteps.forEach((t, i) => {
    box(s, 0.85, 2.15 + i * 0.88, 5.35, 0.68, t, {
      fill: H.dangerLight,
      border: H.danger,
      fontSize: 10.5,
    });
  });

  s.addShape("roundRect", {
    x: 6.88,
    y: 1.35,
    w: 5.85,
    h: 5.4,
    fill: { color: H.white },
    line: { color: H.primary, width: 1.25 },
    rectRadius: 0.1,
  });
  box(s, 7.13, 1.5, 5.35, 0.48, "ລະບົບໃໝ່ HRMS (Multi-Organization Web App)", {
    fill: H.primary,
    border: H.primary,
    color: H.white,
    bold: true,
    fontSize: 12,
  });
  const newSteps = [
    "1. ຄຸ້ມຄອງຫຼາຍອົງກອນ + ກຳນົດປະເພດລາ/ສະຫວັດດີການເອງ",
    "2. ສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ (QR, GPS+Photo, Kiosk, CSV)",
    "3. ອະນຸມັດລາພັກ/OT/ສະຫວັດດີການ ພ້ອມຕັດໂຄຕ້າອັດຕະໂນມັດ",
    "4. ຄິດໄລ່ Payroll ACID Transaction + ພິມ Payslip ທັນທີ",
    "5. ປະເມີນ KPI, ບັດ QR Code, ລາຍງານ A4 7 ປະເພດ & Audit",
  ];
  newSteps.forEach((t, i) => {
    box(s, 7.13, 2.15 + i * 0.88, 5.35, 0.68, t, {
      fill: H.primaryLight,
      border: H.primary,
      fontSize: 10.5,
    });
  });
}

export function drawContextDiagramSlide(s: PptxGenJS.Slide) {
  box(s, 4.45, 2.65, 4.4, 1.5, "0. ລະບົບຄຸ້ມຄອງພະນັກງານ HRMS\n(Multi-Org · Attendance · Leave · Welfare · Payroll)", {
    fill: H.primaryDark,
    border: H.accent,
    color: H.white,
    bold: true,
    fontSize: 13,
  });
  box(s, 0.6, 2.75, 2.9, 1.3, "HR Admin (ADMIN)\nຕັ້ງຄ່າອົງກອນ/ນະໂຍບາຍ\nPayroll & ລາຍງານ A4", {
    fill: H.primaryTint,
    border: H.primary,
    bold: true,
  });
  box(s, 9.8, 2.75, 2.9, 1.3, "ຫົວໜ້າພະແນກ (MANAGER)\nອະນຸມັດລາ/OT\nປະເມີນ KPI ທີມງານ", {
    fill: H.accentLight,
    border: H.accent,
    bold: true,
  });
  box(s, 4.45, 5.2, 4.4, 1.35, "ພະນັກງານ (EMPLOYEE)\nສະແກນເຂົ້າ-ອອກ (QR/GPS/Kiosk PIN)\nຂໍລາ/OT/ສະຫວັດດີການ · ເບິ່ງ Payslip", {
    fill: H.successLight,
    border: H.success,
    bold: true,
  });

  arrow(s, 3.5, 3.4, 4.45, 3.4, { both: true, color: H.primary });
  arrow(s, 8.85, 3.4, 9.8, 3.4, { both: true, color: H.accent });
  arrow(s, 6.65, 4.15, 6.65, 5.2, { both: true, color: H.success });
}

export function drawPhcSlide(s: PptxGenJS.Slide) {
  box(s, 4.1, 1.35, 5.1, 0.62, "ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ (HRMS)", {
    fill: H.primaryDark,
    border: H.accent,
    color: H.white,
    bold: true,
    fontSize: 12.5,
  });

  const cols = [
    {
      x: 0.6,
      title: "1.0 ຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ",
      fill: H.primaryTint,
      items: ["1.1 ອົງກອນ (Multi-Org)", "1.2 ພະແນກ & ຕຳແໜ່ງ", "1.3 ກະເຮັດວຽກ & Geofence", "1.4 ພະນັກງານ, QR/PIN & ສັນຍາ", "1.5 ປະເພດລາພັກ & ວັນພັກ", "1.6 ປະເພດສະຫວັດດີການກຳນົດເອງ", "1.7 ເກນ KPI & ຝຶກອົບຮົມ"],
    },
    {
      x: 4.72,
      title: "2.0 ການດຳເນີນງານຫຼັກ",
      fill: H.accentLight,
      items: ["2.1 ສະແກນເຂົ້າ-ອອກ (QR/GPS/Kiosk)", "2.2 ບັນທຶກເວລາ & Import CSV", "2.3 ຂໍລາພັກ & ຕັດໂຄຕ້າ", "2.4 ຂໍເຮັດວຽກລ່ວງເວລາ (OT)", "2.5 ຈັດສັນ & ຂໍເບີກສະຫວັດດີການ", "2.6 ຄິດໄລ່ Payroll & Payslip", "2.7 ປະເມີນ KPI & ຝຶກອົບຮົມ"],
    },
    {
      x: 8.84,
      title: "3.0 ລາຍງານ & ພິມເອກະສານ",
      fill: H.successLight,
      items: ["3.1 ລາຍງານພະນັກງານ & ສັນຍາ", "3.2 ລາຍງານການສະແກນເຂົ້າ-ອອກ", "3.3 ລາຍງານມາຊ້າ & OT", "3.4 ລາຍງານລາພັກ & ໂຄຕ້າ", "3.5 ລາຍງານສະຫວັດດີການ", "3.6 ລາຍງານ Payroll & KPI", "3.7 ບັດ QR Code & Audit Logs"],
    },
  ];

  cols.forEach((col) => {
    arrow(s, 6.65, 1.97, col.x + 1.95, 2.35, { color: H.primary });
    box(s, col.x, 2.35, 3.9, 0.52, col.title, {
      fill: H.primary,
      border: H.primary,
      color: H.white,
      bold: true,
      fontSize: 11,
    });
    col.items.forEach((it, idx) => {
      box(s, col.x, 2.98 + idx * 0.54, 3.9, 0.46, it, {
        fill: col.fill,
        border: H.primary,
        fontSize: 9.8,
      });
    });
  });
}

export function drawDfdLevel0Slide(s: PptxGenJS.Slide) {
  const rows = [
    { y: 1.55, ent: "HR Admin\n(ADMIN)", proc: "1.0 ຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ\n(Multi-Org, Leave/Welfare Types)", store: "D1–D7: organizations, departments, positions,\nwork_shifts, employees, leave_types, welfare_types", fill: H.primaryTint },
    { y: 3.35, ent: "Employee /\nManager / HR", proc: "2.0 ການດຳເນີນງານຫຼັກ\n(Scan, Leave, OT, Welfare, Payroll)", store: "D8–D13: attendance_records, leave_requests,\novertime_requests, welfare_claims, payroll_runs/items", fill: H.primaryLight },
    { y: 5.15, ent: "HR Admin /\nManager", proc: "3.0 ລາຍງານ & ເອກະສານ A4\n(7 Reports, QR Cards, Payslip)", store: "ອ່ານຂໍ້ມູນຈາກ D1–D13 + audit_logs\nສົ່ງອອກລາຍງານທາງການລາວພ້ອມພິມ", fill: H.successLight },
  ];

  rows.forEach((r) => {
    box(s, 0.6, r.y, 2.4, 1.25, r.ent, { fill: H.surfaceBg, border: H.neutralBody, bold: true });
    arrow(s, 3.0, r.y + 0.62, 3.65, r.y + 0.62, { both: true });
    box(s, 3.65, r.y, 4.3, 1.25, r.proc, { fill: r.fill, border: H.primary, bold: true, fontSize: 11 });
    arrow(s, 7.95, r.y + 0.62, 8.6, r.y + 0.62, { both: true });
    box(s, 8.6, r.y, 4.13, 1.25, r.store, { fill: H.accentLight, border: H.accent, fontSize: 9.5 });
  });
}

export function drawErDiagramSlide(s: PptxGenJS.Slide) {
  box(s, 0.6, 1.4, 2.7, 0.72, "organizations (1)\nMulti-Org Root", { fill: H.primaryDark, color: H.white, bold: true });
  box(s, 0.6, 2.5, 2.7, 0.72, "departments / positions /\nwork_shifts (M)", { fill: H.primaryTint, bold: true });
  box(s, 4.8, 2.1, 3.4, 1.15, "employees (Center Entity)\nPK id · UK qrToken · kioskPin\nFK org, dept, pos, shift, user", { fill: H.primary, color: H.white, bold: true, fontSize: 10.5 });
  box(s, 4.8, 1.3, 3.4, 0.58, "users (1 : 1) — RBAC & Auth", { fill: H.surfaceBg, border: H.neutralBody, bold: true });

  box(s, 9.4, 1.4, 3.3, 0.85, "attendance_records (M)\nQR / GPS+Photo / Kiosk / CSV", { fill: H.primaryLight });
  box(s, 9.4, 2.5, 3.3, 0.85, "leave_types / balances /\nleave_requests (M:M)", { fill: H.accentLight, border: H.accent });
  box(s, 9.4, 3.6, 3.3, 0.85, "welfare_types / claims /\nemployee_welfare (M:M)", { fill: H.accentLight, border: H.accent });
  box(s, 9.4, 4.7, 3.3, 0.85, "overtime_requests (M)\n1.5x / 2.0x / 3.0x", { fill: H.primaryLight });
  box(s, 4.8, 4.3, 3.4, 1.0, "payroll_runs (1) : payroll_items (M)\nACID Gross / Deductions / Net", { fill: H.successLight, border: H.success, bold: true });
  box(s, 0.6, 4.3, 3.1, 1.0, "kpi_training_catalog /\nperformance_evaluations /\ntraining_records", { fill: H.primaryLight });

  arrow(s, 1.95, 2.12, 1.95, 2.5);
  arrow(s, 3.3, 2.8, 4.8, 2.7);
  arrow(s, 6.5, 1.88, 6.5, 2.1, { both: true });
  arrow(s, 8.2, 2.4, 9.4, 1.82);
  arrow(s, 8.2, 2.6, 9.4, 2.92);
  arrow(s, 8.2, 2.8, 9.4, 4.02);
  arrow(s, 8.2, 3.0, 9.4, 5.12);
  arrow(s, 6.5, 3.25, 6.5, 4.3);
  arrow(s, 4.8, 3.1, 3.7, 4.5);
}

export function drawTableMappingSlide(s: PptxGenJS.Slide) {
  const rows: PptxGenJS.TableRow[] = [
    [
      { text: "ກຸ່ມຕາຕະລາງ (PostgreSQL 16)", options: { fill: { color: H.primary }, color: H.white, bold: true } },
      { text: "ຊື່ຕາຕະລາງ (21 Models)", options: { fill: { color: H.primary }, color: H.white, bold: true } },
      { text: "Keys & ຄວາມສຳພັນຫຼັກ", options: { fill: { color: H.primary }, color: H.white, bold: true } },
    ],
    [
      { text: "Core & Multi-Org" },
      { text: "organizations, users, accounts, sessions, verification_tokens, audit_logs" },
      { text: "PK id, UK code/email, FK organizationId, userId" },
    ],
    [
      { text: "1.0 Master Data" },
      { text: "departments, positions, work_shifts, employees, leave_types, holidays, welfare_types, kpi_training_catalog" },
      { text: "PK id, UK (organizationId, code), UK qrToken, Decimal(14,2)" },
    ],
    [
      { text: "2.0 Attendance & OT" },
      { text: "attendance_records, overtime_requests" },
      { text: "UK (employeeId, workDate), FK shiftId, Haversine GPS" },
    ],
    [
      { text: "2.0 Leave & Welfare" },
      { text: "leave_balances, leave_requests, employee_welfare, welfare_claims" },
      { text: "UK (employeeId, leaveTypeId, year), ACID quota deduction" },
    ],
    [
      { text: "2.0 Payroll & KPI" },
      { text: "payroll_runs, payroll_items, performance_evaluations, performance_evaluation_items, training_records" },
      { text: "UK (organizationId, year, month), UK (payrollRunId, employeeId)" },
    ],
  ];

  s.addTable(rows, {
    x: 0.6,
    y: 1.45,
    w: 12.13,
    colW: [2.4, 5.3, 4.43],
    border: { type: "solid", pt: 0.75, color: H.neutralBorder },
    fontFace: FONT_LAO,
    fontSize: 10.5,
    valign: "middle",
    rowH: 0.82,
    autoPage: false,
  });
}
