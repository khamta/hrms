import { THEME } from "./theme.ts";

const C = THEME.css;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function sh(text: string): string {
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments
    .map((seg) =>
      /[\u0E80-\u0EFF]/.test(seg)
        ? `<span class="lo">${esc(seg)}</span>`
        : `<span class="en">${esc(seg)}</span>`
    )
    .join("");
}

export const DIAGRAM_CSS = `
  .dg-wrap { margin: 2mm auto 1mm; width: 100%; box-sizing: border-box; font-size: 9.2pt; line-height: 1.4; }
  .dg-row { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .dg-col { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .dg-box { border: 1px solid ${C.neutralBorder}; border-left: 4px solid ${C.primary}; background: ${C.primaryLight}; color: ${C.neutralDark}; border-radius: 8px; padding: 6px 10px; text-align: center; box-sizing: border-box; }
  .dg-box.navy { border-color: ${C.primaryDark}; border-left-color: ${C.accent}; background: ${C.primaryDark}; color: #ffffff; }
  .dg-box.tint { border-left-color: ${C.primary}; background: ${C.primaryTint}; }
  .dg-box.amber { border-left-color: ${C.accent}; background: ${C.accentLight}; }
  .dg-box.danger { border-left-color: ${C.danger}; background: ${C.dangerLight}; }
  .dg-box.success { border-left-color: ${C.success}; background: ${C.successLight}; }
  .dg-box.slate { border-left-color: ${C.neutralBody}; background: ${C.surfaceBg}; }
  .dg-box.left { text-align: left; }
  .dg-title { font-weight: 700; }
  .dg-arrow { font-weight: 700; color: ${C.neutralBody}; font-size: 12pt; flex-shrink: 0; text-align: center; }
  .dg-card { font-weight: 700; color: ${C.accent}; font-size: 10.5pt; padding: 0 4px; }
  .dg-dfd-row { display: grid; grid-template-columns: 24% 6% 34% 6% 30%; align-items: center; margin-bottom: 5px; }
  .dg-table { width: 100%; border-collapse: collapse; font-size: 8.8pt; margin: 0; }
  .dg-table th { background: ${C.primary}; color: #fff; padding: 5px 6px; border: 1px solid ${C.neutralBorder}; }
  .dg-table td { padding: 4px 6px; border: 1px solid ${C.neutralBorder}; text-align: left; }
  .dg-table tr:nth-child(even) td { background: ${C.surfaceBg}; }
  .dg-table td.c { text-align: center; font-weight: 700; color: ${C.accent}; background: ${C.accentLight}; }
`;

function erRelationHtml(left: string, cardL: string, rel: string, cardR: string, right: string): string {
  return `
    <div class="dg-wrap">
      <div class="dg-row">
        <div class="dg-box tint" style="width:32%;"><div class="dg-title">${sh(left)}</div></div>
        <div class="dg-card en">${esc(cardL)}</div>
        <div class="dg-arrow">──</div>
        <div class="dg-box amber" style="width:22%;border-radius:16px;"><div class="dg-title">${sh(rel)}</div></div>
        <div class="dg-arrow">──</div>
        <div class="dg-card en">${esc(cardR)}</div>
        <div class="dg-box" style="width:32%;"><div class="dg-title">${sh(right)}</div></div>
      </div>
    </div>
  `;
}

function dfdHtml(rows: Array<{ entity: string; process: string; stores: string; cls: string }>): string {
  return `
    <div class="dg-wrap">
      ${rows
        .map(
          (r) => `
        <div class="dg-dfd-row">
          <div class="dg-box slate"><div class="dg-title">${sh(r.entity)}</div></div>
          <div class="dg-arrow">↔</div>
          <div class="dg-box ${r.cls}"><div class="dg-title">${sh(r.process)}</div></div>
          <div class="dg-arrow">↔</div>
          <div class="dg-box amber left">${sh(r.stores)}</div>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

function flowHtml(steps: Array<{ text: string; cls: string }>): string {
  return `
    <div class="dg-wrap dg-col">
      ${steps
        .map(
          (st, idx) => `
        <div class="dg-box ${st.cls}" style="width:88%;"><div class="dg-title">${sh(st.text)}</div></div>
        ${idx < steps.length - 1 ? `<div class="dg-arrow">↓</div>` : ""}
      `
        )
        .join("")}
    </div>
  `;
}

export function buildHtmlDiagram(filename: string): string | null {
  switch (filename) {
    case "fig-2-1-info-system.png":
      return `
        <div class="dg-wrap">
          <div class="dg-row">
            <div class="dg-box tint" style="width:29%;"><div class="dg-title">${sh("ຂໍ້ມູນ (Data / Input)")}</div><div>${sh("ພະນັກງານ, ການສະແກນ, ລາພັກ")}</div></div>
            <div class="dg-arrow">→</div>
            <div class="dg-box amber" style="width:29%;"><div class="dg-title">${sh("ຂະບວນການ (Process)")}</div><div>${sh("ຄິດໄລ່ເວລາ, ໂຄຕ້າ, Payroll")}</div></div>
            <div class="dg-arrow">→</div>
            <div class="dg-box success" style="width:29%;"><div class="dg-title">${sh("ຂໍ້ມູນຂ່າວສານ (Output)")}</div><div>${sh("ລາຍງານ A4, ສະລິບ, ບັດ QR")}</div></div>
          </div>
        </div>
      `;

    case "fig-2-2-er-1-1.png":
      return erRelationHtml("ບັນຊີຜູ້ໃຊ້ (User)", "1", "ເຊື່ອມໂຍງ", "1", "ພະນັກງານ (Employee)");

    case "fig-2-3-er-1-m.png":
      return erRelationHtml("ພະແນກ (Department)", "1", "ສັງກັດ", "M", "ພະນັກງານ (Employee)");

    case "fig-2-4-er-m-m.png":
      return erRelationHtml("ພະນັກງານ (Employee)", "M", "ໄດ້ຮັບສິດ (EmployeeWelfare)", "M", "ສະຫວັດດີການ (WelfareType)");

    case "fig-3-1-old-system.png":
      return flowHtml([
        { text: "1. ເກັບປະຫວັດພະນັກງານ ແລະ ສັນຍາຈ້າງດ້ວຍແຟ້ມເຈ້ຍ / Excel ແຍກກັນ", cls: "danger" },
        { text: "2. ເຊັນຊື່ເຂົ້າ-ອອກວຽກໃສ່ປຶ້ມ ຫຼື ດຶງຂໍ້ມູນເຄື່ອງສະແກນມາລວມດ້ວຍມື", cls: "danger" },
        { text: "3. ຂຽນໃບຄຳຮ້ອງຂໍລາພັກ, OT ແລະ ຂໍເບີກສະຫວັດດີການດ້ວຍເຈ້ຍ (ອະນຸມັດຊ້າ)", cls: "amber" },
        { text: "4. ຄິດໄລ່ເງິນເດືອນ (Payroll), ຫັກມາຊ້າ, SSO ແລະ ພາສີດ້ວຍ Excel ມັກຜິດພາດ", cls: "danger" },
        { text: "5. ສັງລວມລາຍງານຜູ້ບໍລິຫານ ແລະ ປະເມີນ KPI ໃຊ້ເວລາດົນ", cls: "danger" },
      ]);

    case "fig-3-2-new-system.png":
      return flowHtml([
        { text: "1. ຕັ້ງຄ່າອົງກອນ (Multi-Org), ພະແນກ, ຕຳແໜ່ງ, ກະ, ປະເພດລາພັກ & ສະຫວັດດີການກຳນົດເອງ", cls: "tint" },
        { text: "2. ພະນັກງານສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ (QR/Barcode, GPS+Photo, Kiosk PIN, CSV Import)", cls: "" },
        { text: "3. ຍື່ນຄຳຂໍລາພັກ (ຕັດໂຄຕ້າອັດຕະໂນມັດ), ຂໍ OT & ຂໍເບີກສະຫວັດດີການ ອະນຸມັດຜ່ານເວັບ", cls: "amber" },
        { text: "4. ລະບົບຄິດໄລ່ເງິນເດືອນ (Payroll ACID Transaction) + ອອກໃບສະລິບ (Payslip) ອັດຕະໂນມັດ", cls: "success" },
        { text: "5. ປະເມີນ KPI, ຝຶກອົບຮົມ, ພິມບັດ QR Code, ລາຍງານ A4 7 ປະເພດ & Audit Logs", cls: "navy" },
      ]);

    case "fig-3-3-context-diagram.png":
      return `
        <div class="dg-wrap dg-col">
          <div class="dg-row" style="width:100%;">
            <div class="dg-box tint" style="width:28%;"><div class="dg-title">${sh("HR Admin (ADMIN)")}</div><div>${sh("ຕັ້ງຄ່ານະໂຍບາຍ, Payroll, ລາຍງານ")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box navy" style="width:36%;"><div class="dg-title">${sh("0. ລະບົບ HRMS")}</div><div>${sh("Multi-Org · Attendance · Leave · Welfare · Payroll")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box amber" style="width:28%;"><div class="dg-title">${sh("Manager")}</div><div>${sh("ອະນຸມັດລາ/OT, ປະເມີນ KPI")}</div></div>
          </div>
          <div class="dg-arrow">↕</div>
          <div class="dg-box success" style="width:46%;"><div class="dg-title">${sh("Employee (ພະນັກງານ)")}</div><div>${sh("ສະແກນເຂົ້າ-ອອກ (QR/GPS/Kiosk), ຂໍລາ/OT/ສະຫວັດດີການ, Payslip")}</div></div>
        </div>
      `;

    case "fig-3-4-phc.png":
      return `
        <div class="dg-wrap">
          <table class="dg-table">
            <thead><tr><th>1.0 ຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ</th><th>2.0 ການດຳເນີນງານຫຼັກ</th><th>3.0 ລາຍງານ & ເອກະສານ A4</th></tr></thead>
            <tbody>
              <tr><td>${sh("1.1 ອົງກອນ / ສາຂາ (Multi-Org)")}</td><td>${sh("2.1 ສະແກນເຂົ້າ-ອອກ (QR/GPS/Kiosk)")}</td><td>${sh("3.1 ລາຍງານພະນັກງານ & ສັນຍາຈ້າງ")}</td></tr>
              <tr><td>${sh("1.2 ພະແນກ & ຕຳແໜ່ງງານ")}</td><td>${sh("2.2 ບັນທຶກເວລາ & Import CSV")}</td><td>${sh("3.2 ລາຍງານການສະແກນເຂົ້າ-ອອກ")}</td></tr>
              <tr><td>${sh("1.3 ກະເຮັດວຽກ & Geofence")}</td><td>${sh("2.3 ຂໍລາພັກ, ອະນຸມັດ & ໂຄຕ້າ")}</td><td>${sh("3.3 ລາຍງານມາຊ້າ & ຊົ່ວໂມງ OT")}</td></tr>
              <tr><td>${sh("1.4 ພະນັກງານ, QR/PIN & ສັນຍາ")}</td><td>${sh("2.4 ຂໍເຮັດວຽກລ່ວງເວລາ (OT)")}</td><td>${sh("3.4 ລາຍງານລາພັກ & ໂຄຕ້າຄົງເຫຼືອ")}</td></tr>
              <tr><td>${sh("1.5 ປະເພດລາພັກ & ວັນພັກ (ກຳນົດເອງ)")}</td><td>${sh("2.5 ຈັດສັນ & ຂໍເບີກສະຫວັດດີການ")}</td><td>${sh("3.5 ລາຍງານສະຫວັດດີການ & Payroll")}</td></tr>
              <tr><td>${sh("1.6 ປະເພດສະຫວັດດີການ (ກຳນົດເອງ)")}</td><td>${sh("2.6 ຄິດໄລ່ Payroll & ໃບສະລິບ")}</td><td>${sh("3.6 ບັດພະນັກງານ QR Code")}</td></tr>
              <tr><td>${sh("1.7 ເກນ KPI & ຫຼັກສູດຝຶກອົບຮົມ")}</td><td>${sh("2.7 ປະເມີນ KPI & ຝຶກອົບຮົມ")}</td><td>${sh("3.7 ປະຫວັດການໃຊ້ງານ Audit Logs")}</td></tr>
            </tbody>
          </table>
        </div>
      `;

    case "fig-3-5-dfd-level0.png":
      return dfdHtml([
        { entity: "HR Admin", process: "1.0 ຈັດການຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ", stores: "D1 organizations, D2 departments, D3 positions, D4 work_shifts, D5 employees, D6 leave_types, D7 welfare_types", cls: "tint" },
        { entity: "Employee / Manager / HR", process: "2.0 ສະແກນ, ລາພັກ, OT, ສະຫວັດດີການ, Payroll & KPI", stores: "D8 attendance_records, D9 leave_requests/balances, D10 overtime_requests, D11 welfare_claims, D12 payroll_runs/items", cls: "" },
        { entity: "HR Admin / Manager", process: "3.0 ອອກລາຍງານ A4, ບັດ QR & ສະລິບ", stores: "ອ່ານ D1–D13 + audit_logs → ລາຍງານ 7 ປະເພດ, ID Card, Payslip", cls: "success" },
      ]);

    case "fig-3-6-dfd-l1-p1.png":
      return dfdHtml([
        { entity: "HR Admin", process: "1.1 ຕັ້ງຄ່າອົງກອນ, ພະແນກ & ຕຳແໜ່ງ", stores: "organizations, departments, positions", cls: "tint" },
        { entity: "HR Admin", process: "1.2 ກະເຮັດວຽກ & ພະນັກງານ (QR/PIN)", stores: "work_shifts, employees, leave_balances", cls: "" },
        { entity: "HR Admin", process: "1.3 ປະເພດລາພັກ, ວັນພັກ & ສະຫວັດດີການກຳນົດເອງ", stores: "leave_types, holidays, welfare_types, kpi_training_catalog", cls: "amber" },
      ]);

    case "fig-3-7-dfd-l1-p2.png":
      return dfdHtml([
        { entity: "Employee / Kiosk", process: "2.1 ສະແກນເຂົ້າ-ອອກ & CSV Import", stores: "employees, work_shifts → attendance_records", cls: "tint" },
        { entity: "Employee / Manager / HR", process: "2.2 ຂໍລາພັກ, OT & ສະຫວັດດີການ", stores: "leave_requests, leave_balances, overtime_requests, welfare_claims", cls: "" },
        { entity: "HR Admin / Manager", process: "2.3 ຄິດໄລ່ Payroll & ປະເມີນ KPI", stores: "payroll_runs, payroll_items, performance_evaluations, training_records", cls: "success" },
      ]);

    case "fig-3-8-dfd-l1-p3.png":
      return dfdHtml([
        { entity: "HR / Manager", process: "3.1 ລາຍງານພະນັກງານ, ການເຂົ້າ-ອອກ & OT", stores: "employees, attendance_records, overtime_requests", cls: "tint" },
        { entity: "HR / Manager", process: "3.2 ລາຍງານລາພັກ, ສະຫວັດດີການ & Payroll", stores: "leave_requests, leave_balances, welfare_claims, payroll_runs", cls: "" },
        { entity: "HR / Employee", process: "3.3 ບັດ QR Code, ສະລິບ Payslip & Audit Logs", stores: "employees, payroll_items, audit_logs", cls: "success" },
      ]);

    case "fig-3-9-er-diagram.png":
      return `
        <div class="dg-wrap">
          <table class="dg-table">
            <thead><tr><th>Entity ຕົ້ນທາງ</th><th>ຄວາມສຳພັນ</th><th>Entity ປາຍທາງ</th><th>ຄຳອະທິບາຍ</th></tr></thead>
            <tbody>
              <tr><td class="en">organizations</td><td class="c en">1 : M</td><td class="en">departments, positions, work_shifts, employees</td><td>${sh("ຮອງຮັບຫຼາຍອົງກອນ/ສາຂາ")}</td></tr>
              <tr><td class="en">users</td><td class="c en">1 : 1</td><td class="en">employees</td><td>${sh("ບັນຊີເຂົ້າລະບົບ 1 ຕໍ່ 1 ພະນັກງານ")}</td></tr>
              <tr><td class="en">departments / positions / work_shifts</td><td class="c en">1 : M</td><td class="en">employees</td><td>${sh("ໂຄງສ້າງສັງກັດ ແລະ ກະເຮັດວຽກ")}</td></tr>
              <tr><td class="en">employees</td><td class="c en">1 : M</td><td class="en">attendance_records, overtime_requests</td><td>${sh("ບັນທຶກສະແກນ 4 ຮູບແບບ ແລະ OT")}</td></tr>
              <tr><td class="en">employees &amp; leave_types</td><td class="c en">M : M</td><td class="en">leave_balances, leave_requests</td><td>${sh("ໂຄຕ້າປະຈຳປີ ແລະ ການຂໍລາພັກ")}</td></tr>
              <tr><td class="en">employees &amp; welfare_types</td><td class="c en">M : M</td><td class="en">employee_welfare, welfare_claims</td><td>${sh("ສິດສະຫວັດດີການປະຈຳ ແລະ ການຂໍເບີກ")}</td></tr>
              <tr><td class="en">payroll_runs</td><td class="c en">1 : M</td><td class="en">payroll_items</td><td>${sh("ຮອບເງິນເດືອນ ແລະ ສະລິບພະນັກງານ")}</td></tr>
              <tr><td class="en">performance_evaluations</td><td class="c en">1 : M</td><td class="en">performance_evaluation_items</td><td>${sh("ໃບປະເມີນ KPI ແບບຖ່ວງນ້ຳໜັກ")}</td></tr>
            </tbody>
          </table>
        </div>
      `;

    case "fig-3-10-table-mapping.png":
      return `
        <div class="dg-wrap">
          <table class="dg-table">
            <thead><tr><th>ຕາຕະລາງ (Table)</th><th>PK / UK</th><th>FK</th><th>ໜ້າທີ່ຫຼັກ</th></tr></thead>
            <tbody>
              <tr><td class="en">organizations</td><td class="en">id (PK), code (UK)</td><td class="en">-</td><td>${sh("ຂໍ້ມູນອົງກອນ/ສາຂາ")}</td></tr>
              <tr><td class="en">users, audit_logs</td><td class="en">id (PK), email (UK)</td><td class="en">organizationId, userId</td><td>${sh("ສິດ RBAC & Audit Trail")}</td></tr>
              <tr><td class="en">departments, positions, work_shifts</td><td class="en">id (PK)</td><td class="en">organizationId, departmentId</td><td>${sh("ພະແນກ, ຕຳແໜ່ງ & ກະ/Geofence")}</td></tr>
              <tr><td class="en">employees</td><td class="en">id (PK), qrToken (UK)</td><td class="en">org, dept, pos, shift, user</td><td>${sh("ທະບຽນພະນັກງານ, QR/PIN & ສັນຍາ")}</td></tr>
              <tr><td class="en">leave_types, holidays, leave_balances, leave_requests</td><td class="en">id (PK), requestNo (UK)</td><td class="en">org, employeeId, leaveTypeId</td><td>${sh("ນະໂຍບາຍລາພັກກຳນົດເອງ & ໂຄຕ້າ")}</td></tr>
              <tr><td class="en">welfare_types, employee_welfare, welfare_claims</td><td class="en">id (PK), claimNo (UK)</td><td class="en">org, employeeId, welfareTypeId</td><td>${sh("ສະຫວັດດີການກຳນົດເອງ & ຂໍເບີກ")}</td></tr>
              <tr><td class="en">attendance_records, overtime_requests</td><td class="en">id (PK), requestNo (UK)</td><td class="en">org, employeeId, shiftId</td><td>${sh("ການສະແກນເຂົ້າ-ອອກ & OT")}</td></tr>
              <tr><td class="en">payroll_runs, payroll_items</td><td class="en">id (PK), runNo (UK)</td><td class="en">org, payrollRunId, employeeId</td><td>${sh("ເງິນເດືອນ & ໃບສະລິບ Payslip")}</td></tr>
              <tr><td class="en">kpi_training_catalog, performance_evaluations, training_records</td><td class="en">id (PK), evalNo (UK)</td><td class="en">org, employeeId, catalogId</td><td>${sh("ປະເມີນ KPI & ຝຶກອົບຮົມ")}</td></tr>
            </tbody>
          </table>
        </div>
      `;

    default:
      return null;
  }
}
