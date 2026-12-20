import {
  AlignmentType,
  BorderStyle,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { THEME } from "./theme";

const FONT_LAO = THEME.fonts.lao;
const FONT_EN = THEME.fonts.en;
const H = THEME.hex;

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: H.white };
const NO_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };

function leftAccentBorders(color = H.primary) {
  const thin = { style: BorderStyle.SINGLE, size: 6, color: H.neutralBorder };
  const thick = { style: BorderStyle.SINGLE, size: 24, color };
  return { top: thin, bottom: thin, right: thin, left: thick };
}

function smartRuns(text: string, opts?: { size?: number; bold?: boolean; color?: string }): TextRun[] {
  const size = opts?.size ?? 20;
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments.map((seg) => {
    const isLao = /[\u0E80-\u0EFF]/.test(seg);
    return new TextRun({
      text: seg,
      size,
      bold: opts?.bold,
      color: opts?.color,
      font: isLao
        ? { name: FONT_LAO, ascii: FONT_LAO, hAnsi: FONT_LAO, cs: FONT_LAO, eastAsia: FONT_LAO }
        : { name: FONT_EN, ascii: FONT_EN, hAnsi: FONT_EN, cs: FONT_LAO },
    });
  });
}

function cellP(
  text: string,
  opts?: { size?: number; bold?: boolean; color?: string; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.CENTER,
    spacing: { before: 20, after: 20, line: 260 },
    children: smartRuns(text, opts),
  });
}

function boxCell(
  lines: string[],
  opts?: {
    widthPct?: number;
    fill?: string;
    borderColor?: string;
    color?: string;
    bold?: boolean;
    size?: number;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
  }
): TableCell {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    borders: leftAccentBorders(opts?.borderColor ?? H.primary),
    shading: { type: ShadingType.CLEAR, fill: opts?.fill ?? H.primaryLight },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: lines.map((l, idx) =>
      cellP(l, {
        size: opts?.size ?? 20,
        bold: opts?.bold ?? idx === 0,
        color: opts?.color ?? H.neutralDark,
        align: opts?.align ?? AlignmentType.CENTER,
      })
    ),
  });
}

function arrowCell(symbol: string, widthPct = 8, label?: string): TableCell {
  const children: Paragraph[] = [cellP(symbol, { size: 22, bold: true, color: H.neutralBody })];
  if (label) children.push(cellP(label, { size: 17, color: H.neutralMuted }));
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    verticalAlign: VerticalAlign.CENTER,
    children,
  });
}

function spacerCell(widthPct: number): TableCell {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    children: [cellP("")],
  });
}

function erRelationTable(left: string, cardL: string, rel: string, cardR: string, right: string): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          boxCell([left], { widthPct: 33, fill: H.primaryTint, borderColor: H.primary }),
          arrowCell(`${cardL} ─`, 8),
          boxCell([rel], { widthPct: 18, fill: H.accentLight, borderColor: H.accent }),
          arrowCell(`─ ${cardR}`, 8),
          boxCell([right], { widthPct: 33, fill: H.primaryLight, borderColor: H.primary }),
        ],
      }),
    ],
  });
}

function verticalFlow(steps: Array<{ text: string; fill?: string; border?: string; color?: string }>): Table {
  const rows: TableRow[] = [];
  steps.forEach((st, idx) => {
    rows.push(
      new TableRow({
        children: [
          spacerCell(8),
          boxCell([st.text], {
            widthPct: 84,
            fill: st.fill ?? H.primaryLight,
            borderColor: st.border ?? H.primary,
            color: st.color ?? H.neutralDark,
          }),
          spacerCell(8),
        ],
      })
    );
    if (idx < steps.length - 1) {
      rows.push(
        new TableRow({
          children: [spacerCell(8), arrowCell("↓", 84), spacerCell(8)],
        })
      );
    }
  });
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
}

function dfdRowsTable(
  rows: Array<{ entity: string; process: string; stores: string; fill?: string }>
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      (r) =>
        new TableRow({
          children: [
            boxCell([r.entity], { widthPct: 24, fill: H.surfaceBg, borderColor: H.neutralBody, size: 18 }),
            arrowCell("↔", 6),
            boxCell([r.process], { widthPct: 34, fill: r.fill ?? H.primaryLight, borderColor: H.primary, size: 18 }),
            arrowCell("↔", 6),
            boxCell([r.stores], { widthPct: 30, fill: H.accentLight, borderColor: H.accent, size: 17, align: AlignmentType.LEFT }),
          ],
        })
    ),
  });
}

function gridTable(headers: string[], rows: string[][]): Table {
  const border = { style: BorderStyle.SINGLE, size: 6, color: H.neutralBorder };
  const borders = { top: border, bottom: border, left: border, right: border };
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map(
          (h) =>
            new TableCell({
              borders,
              shading: { type: ShadingType.CLEAR, fill: H.primary },
              margins: { top: 70, bottom: 70, left: 80, right: 80 },
              children: [cellP(h, { size: 19, bold: true, color: H.white })],
            })
        ),
      }),
      ...rows.map(
        (row, idx) =>
          new TableRow({
            children: row.map(
              (cell, cIdx) =>
                new TableCell({
                  borders,
                  shading: idx % 2 === 1 ? { type: ShadingType.CLEAR, fill: H.surfaceBg } : undefined,
                  margins: { top: 55, bottom: 55, left: 80, right: 80 },
                  children: [
                    cellP(cell, {
                      size: 18,
                      bold: cIdx === 0,
                      align: cIdx === 1 && cell.length <= 6 ? AlignmentType.CENTER : AlignmentType.LEFT,
                    }),
                  ],
                })
            ),
          })
      ),
    ],
  });
}

/**
 * Editable native Word diagrams for all 14 HRMS figures in Chapters 2 & 3.
 */
export function buildEditableWordDiagram(filename: string): Table[] | null {
  switch (filename) {
    case "fig-2-1-info-system.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                boxCell(["ຂໍ້ມູນ (Data / Input)", "ຂໍ້ມູນພະນັກງານ, ການສະແກນ"], { widthPct: 28, fill: H.primaryTint }),
                arrowCell("→", 8),
                boxCell(["ຂະບວນການ (Process)", "ຄິດໄລ່ເວລາ, ລາພັກ, Payroll"], { widthPct: 28, fill: H.accentLight, borderColor: H.accent }),
                arrowCell("→", 8),
                boxCell(["ຂໍ້ມູນຂ່າວສານ (Output)", "ລາຍງານ A4, ສະລິບ, ບັດ QR"], { widthPct: 28, fill: H.successLight, borderColor: H.success }),
              ],
            }),
          ],
        }),
      ];

    case "fig-2-2-er-1-1.png":
      return [erRelationTable("ບັນຊີຜູ້ໃຊ້ (User)", "1", "ເຊື່ອມໂຍງ", "1", "ພະນັກງານ (Employee)")];

    case "fig-2-3-er-1-m.png":
      return [erRelationTable("ພະແນກ (Department)", "1", "ສັງກັດ", "M", "ພະນັກງານ (Employee)")];

    case "fig-2-4-er-m-m.png":
      return [erRelationTable("ພະນັກງານ (Employee)", "M", "ໄດ້ຮັບສິດ (EmployeeWelfare)", "M", "ປະເພດສະຫວັດດີການ (WelfareType)")];

    case "fig-3-1-old-system.png":
      return [
        verticalFlow([
          { text: "1. ເກັບປະຫວັດພະນັກງານ ແລະ ສັນຍາຈ້າງດ້ວຍແຟ້ມເຈ້ຍ / Excel ແຍກກັນ", fill: H.dangerLight, border: H.danger },
          { text: "2. ເຊັນຊື່ເຂົ້າ-ອອກວຽກໃສ່ປຶ້ມ ຫຼື ດຶງຂໍ້ມູນເຄື່ອງສະແກນມາລວມດ້ວຍມື", fill: H.dangerLight, border: H.danger },
          { text: "3. ຂຽນໃບຄຳຮ້ອງຂໍລາພັກ, OT ແລະ ຂໍເບີກສະຫວັດດີການດ້ວຍເຈ້ຍ (ອະນຸມັດຊ້າ)", fill: H.accentLight, border: H.accent },
          { text: "4. ຄິດໄລ່ເງິນເດືອນ (Payroll), ຫັກມາຊ້າ, SSO ແລະ ພາສີດ້ວຍ Excel ມັກຜິດພາດ", fill: H.dangerLight, border: H.danger },
          { text: "5. ສັງລວມລາຍງານຜູ້ບໍລິຫານ ແລະ ປະເມີນ KPI ໃຊ້ເວລາດົນ", fill: H.dangerLight, border: H.danger },
        ]),
      ];

    case "fig-3-2-new-system.png":
      return [
        verticalFlow([
          { text: "1. ຕັ້ງຄ່າອົງກອນ (Multi-Org), ພະແນກ, ຕຳແໜ່ງ, ກະ, ປະເພດລາພັກ & ສະຫວັດດີການກຳນົດເອງ", fill: H.primaryTint, border: H.primary },
          { text: "2. ພະນັກງານສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ (QR/Barcode, GPS+Photo, Kiosk PIN, CSV Import)", fill: H.primaryLight, border: H.primary },
          { text: "3. ຍື່ນຄຳຂໍລາພັກ (ຕັດໂຄຕ້າອັດຕະໂນມັດ), ຂໍ OT & ຂໍເບີກສະຫວັດດີການ ອະນຸມັດຜ່ານເວັບ", fill: H.accentLight, border: H.accent },
          { text: "4. ລະບົບຄິດໄລ່ເງິນເດືອນ (Payroll ACID Transaction) + ອອກໃບສະລິບ (Payslip) ອັດຕະໂນມັດ", fill: H.successLight, border: H.success },
          { text: "5. ປະເມີນ KPI, ຝຶກອົບຮົມ, ພິມບັດ QR Code, ລາຍງານ A4 7 ປະເພດ & Audit Logs", fill: H.primaryDark, border: H.primaryDark, color: H.white },
        ]),
      ];

    case "fig-3-3-context-diagram.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                boxCell(["ຜູ້ບໍລິຫານ / HR (ADMIN)", "ຕັ້ງຄ່າອົງກອນ/ນະໂຍບາຍ, ອະນຸມັດ, Payroll"], { widthPct: 28, fill: H.primaryTint }),
                arrowCell("↔", 6),
                boxCell(["0. ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ (HRMS)", "Multi-Org · Attendance · Leave · Welfare · Payroll"], { widthPct: 32, fill: H.primaryDark, borderColor: H.accent, color: H.white }),
                arrowCell("↔", 6),
                boxCell(["ຫົວໜ້າພະແນກ (MANAGER)", "ອະນຸມັດລາ/OT, ປະເມີນ KPI ພະແນກ"], { widthPct: 28, fill: H.accentLight, borderColor: H.accent }),
              ],
            }),
            new TableRow({
              children: [spacerCell(28), spacerCell(6), arrowCell("↕", 32), spacerCell(6), spacerCell(28)],
            }),
            new TableRow({
              children: [
                spacerCell(28),
                spacerCell(6),
                boxCell(["ພະນັກງານ (EMPLOYEE)", "ສະແກນເຂົ້າ-ອອກ, ຂໍລາ/OT/ສະຫວັດດີການ, ເບິ່ງ Payslip"], { widthPct: 32, fill: H.successLight, borderColor: H.success }),
                spacerCell(6),
                spacerCell(28),
              ],
            }),
          ],
        }),
      ];

    case "fig-3-4-phc.png":
      return [
        gridTable(
          ["1.0 ຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ", "2.0 ການດຳເນີນງານຫຼັກ (Transactions)", "3.0 ລາຍງານ & ພິມເອກະສານ"],
          [
            ["1.1 ຕັ້ງຄ່າອົງກອນ (Multi-Org)", "2.1 ສະແກນເຂົ້າ-ອອກ (QR/GPS/Kiosk)", "3.1 ລາຍງານພະນັກງານ & ສັນຍາຈ້າງ"],
            ["1.2 ຈັດການພະແນກ & ຕຳແໜ່ງ", "2.2 ບັນທຶກເວລາ & Import CSV", "3.2 ລາຍງານການສະແກນເຂົ້າ-ອອກ"],
            ["1.3 ຈັດການກະເຮັດວຽກ & Geofence", "2.3 ຂໍລາພັກ, ອະນຸມັດ & ໂຄຕ້າ", "3.3 ລາຍງານມາຊ້າ & ຊົ່ວໂມງ OT"],
            ["1.4 ຈັດການພະນັກງານ & ສັນຍາຈ້າງ", "2.4 ຂໍເຮັດວຽກລ່ວງເວລາ (OT)", "3.4 ລາຍງານລາພັກ & ຍອດວັນພັກຄົງເຫຼືອ"],
            ["1.5 ປະເພດລາພັກ & ວັນພັກ (ກຳນົດເອງ)", "2.5 ຈັດສັນ & ຂໍເບີກສະຫວັດດີການ", "3.5 ລາຍງານສະຫວັດດີການ & ການເບີກ"],
            ["1.6 ປະເພດສະຫວັດດີການ (ກຳນົດເອງ)", "2.6 ຄິດໄລ່ເງິນເດືອນ (Payroll & Payslip)", "3.6 ລາຍງານ Payroll, KPI & ບັດ QR"],
            ["1.7 ເກນ KPI & ຫຼັກສູດຝຶກອົບຮົມ", "2.7 ປະເມີນ KPI & ບັນທຶກຝຶກອົບຮົມ", "3.7 ປະຫວັດການໃຊ້ງານ (Audit Logs)"],
          ]
        ),
      ];

    case "fig-3-5-dfd-level0.png":
      return [
        dfdRowsTable([
          { entity: "HR Admin", process: "1.0 ຈັດການຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ", stores: "D1 organizations, D2 departments, D3 positions, D4 work_shifts, D5 employees, D6 leave_types, D7 welfare_types" },
          { entity: "Employee / Manager / HR", process: "2.0 ສະແກນເຂົ້າ-ອອກ, ລາພັກ, OT, ສະຫວັດດີການ, Payroll & KPI", stores: "D8 attendance_records, D9 leave_requests/balances, D10 overtime_requests, D11 welfare_claims, D12 payroll_runs/items, D13 kpi/training", fill: H.primaryTint },
          { entity: "HR Admin / Manager", process: "3.0 ອອກລາຍງານ A4, ບັດ QR & ສະລິບ", stores: "ອ່ານຂໍ້ມູນຈາກ D1–D13 + audit_logs → ພິມລາຍງານ 7 ປະເພດ, ID Card, Payslip", fill: H.successLight },
        ]),
      ];

    case "fig-3-6-dfd-l1-p1.png":
      return [
        dfdRowsTable([
          { entity: "HR Admin", process: "1.1 ຕັ້ງຄ່າອົງກອນ & ພະແນກ/ຕຳແໜ່ງ", stores: "organizations, departments, positions" },
          { entity: "HR Admin", process: "1.2 ກະເຮັດວຽກ & ພະນັກງານ (QR/PIN)", stores: "work_shifts, employees, leave_balances" },
          { entity: "HR Admin", process: "1.3 ກຳນົດປະເພດລາພັກ, ວັນພັກ & ສະຫວັດດີການ", stores: "leave_types, holidays, welfare_types, kpi_training_catalog" },
        ]),
      ];

    case "fig-3-7-dfd-l1-p2.png":
      return [
        dfdRowsTable([
          { entity: "Employee / Kiosk", process: "2.1 ສະແກນເຂົ້າ-ອອກ & Import CSV", stores: "employees, work_shifts → attendance_records" },
          { entity: "Employee / Manager / HR", process: "2.2 ຂໍລາພັກ, OT & ສະຫວັດດີການ", stores: "leave_requests, leave_balances, overtime_requests, welfare_claims" },
          { entity: "HR Admin / Manager", process: "2.3 ຄິດໄລ່ Payroll & ປະເມີນ KPI", stores: "payroll_runs, payroll_items, performance_evaluations, training_records" },
        ]),
      ];

    case "fig-3-8-dfd-l1-p3.png":
      return [
        dfdRowsTable([
          { entity: "HR Admin / Manager", process: "3.1 ລາຍງານພະນັກງານ, ການເຂົ້າ-ອອກ & OT", stores: "employees, attendance_records, overtime_requests" },
          { entity: "HR Admin / Manager", process: "3.2 ລາຍງານລາພັກ, ສະຫວັດດີການ & Payroll", stores: "leave_requests, leave_balances, welfare_claims, payroll_runs" },
          { entity: "HR / Employee", process: "3.3 ບັດ QR Code, ໃບສະລິບ Payslip & Audit", stores: "employees, payroll_items, audit_logs" },
        ]),
      ];

    case "fig-3-9-er-diagram.png":
      return [
        gridTable(
          ["Entity ຕົ້ນທາງ", "ຄວາມສຳພັນ", "Entity ປາຍທາງ", "ຄຳອະທິບາຍທຸລະກິດ"],
          [
            ["organizations", "1 : M", "departments, positions, work_shifts, employees", "1 ອົງກອນຄຸ້ມຄອງຫຼາຍພະແນກ, ກະ ແລະ ພະນັກງານ"],
            ["users", "1 : 1", "employees", "1 ບັນຊີຜູ້ໃຊ້ເຊື່ອມໂຍງກັບ 1 ພະນັກງານ"],
            ["departments / positions / work_shifts", "1 : M", "employees", "ພະນັກງານແຕ່ລະຄົນສັງກັດ 1 ພະແນກ, 1 ຕຳແໜ່ງ, 1 ກະ"],
            ["employees", "1 : M", "attendance_records, overtime_requests", "1 ພະນັກງານມີບັນທຶກສະແກນ ແລະ ຄຳຂໍ OT ຫຼາຍຄັ້ງ"],
            ["employees & leave_types", "M : M", "leave_balances / leave_requests", "ໂຄຕ້າປະຈຳປີ ແລະ ຄຳຂໍລາພັກແຍກຕາມປະເພດກຳນົດເອງ"],
            ["employees & welfare_types", "M : M", "employee_welfare / welfare_claims", "ສິດສະຫວັດດີການປະຈຳ ແລະ ຄຳຂໍເບີກສະຫວັດດີການ"],
            ["payroll_runs", "1 : M", "payroll_items (→ employees)", "1 ຮອບເງິນເດືອນປະກອບມີສະລິບພະນັກງານຫຼາຍຄົນ"],
            ["performance_evaluations", "1 : M", "performance_evaluation_items (→ kpi_catalog)", "1 ໃບປະເມີນ KPI ປະກອບມີຫຼາຍເກນຄະແນນຖ່ວງນ້ຳໜັກ"],
          ]
        ),
      ];

    case "fig-3-10-table-mapping.png":
      return [
        gridTable(
          ["ຊື່ຕາຕະລາງ (Table)", "Primary Key", "Foreign Keys (FK)", "ບົດບາດໃນລະບົບ"],
          [
            ["organizations", "id (PK), code (UK)", "-", "ຂໍ້ມູນອົງກອນ/ສາຂາ (Multi-Org)"],
            ["users / audit_logs", "id (PK), email (UK)", "organizationId, userId", "Authentication, RBAC & ປະຫວັດການໃຊ້ງານ"],
            ["departments / positions / work_shifts", "id (PK)", "organizationId, departmentId", "ໂຄງສ້າງອົງກອນ, ຕຳແໜ່ງ & ກະ/Geofence"],
            ["employees", "id (PK), qrToken (UK)", "organizationId, departmentId, positionId, shiftId, userId", "ທະບຽນພະນັກງານ, QR/PIN & ສັນຍາຈ້າງ"],
            ["leave_types / holidays / leave_balances / leave_requests", "id (PK), requestNo (UK)", "organizationId, employeeId, leaveTypeId", "ນະໂຍບາຍລາພັກກຳນົດເອງ, ວັນພັກ & ໂຄຕ້າ"],
            ["welfare_types / employee_welfare / welfare_claims", "id (PK), claimNo (UK)", "organizationId, employeeId, welfareTypeId", "ສະຫວັດດີການກຳນົດເອງ, ສິດປະຈຳ & ຂໍເບີກ"],
            ["attendance_records / overtime_requests", "id (PK), requestNo (UK)", "organizationId, employeeId, shiftId", "ບັນທຶກສະແກນ 4 ຮູບແບບ & OT"],
            ["payroll_runs / payroll_items", "id (PK), runNo (UK)", "organizationId, payrollRunId, employeeId", "ຮອບເງິນເດືອນ & ໃບສະລິບ Payslip"],
            ["kpi_training_catalog / performance_evaluations / training_records", "id (PK), evalNo (UK)", "organizationId, employeeId, catalogId", "ການປະເມີນ KPI & ປະຫວັດຝຶກອົບຮົມ"],
          ]
        ),
      ];

    default:
      return null;
  }
}
