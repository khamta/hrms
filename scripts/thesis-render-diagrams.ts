import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { THEME } from "./thesis/theme.ts";

const ASSETS_DIR = join(process.cwd(), "docs", "thesis", "assets");
const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser(): string {
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p;
  }
  throw new Error("Chrome or Edge executable not found.");
}

const MERMAID_DIAGRAMS: Record<string, string> = {
  "fig-2-1-info-system.mmd": `flowchart LR
  A["ຂໍ້ມູນ (Data / Input)<br/>ພະນັກງານ, ສະແກນ, ລາພັກ"] --> B["ຂະບວນການ (Process)<br/>ຄິດໄລ່ເວລາ, ໂຄຕ້າ, Payroll"]
  B --> C["ຂໍ້ມູນຂ່າວສານ (Output)<br/>ລາຍງານ A4, ສະລິບ, ບັດ QR"]`,
  "fig-2-2-er-1-1.mmd": `erDiagram
  USER ||--|| EMPLOYEE : "1:1 links"`,
  "fig-2-3-er-1-m.mmd": `erDiagram
  DEPARTMENT ||--o{ EMPLOYEE : "1:M contains"`,
  "fig-2-4-er-m-m.mmd": `erDiagram
  EMPLOYEE }o--o{ WELFARE_TYPE : "M:M via employee_welfare"`,
  "fig-3-1-old-system.mmd": `flowchart TD
  S1["1. ເກັບປະຫວັດພະນັກງານ ແລະ ສັນຍາຈ້າງດ້ວຍແຟ້ມເຈ້ຍ / Excel"] --> S2["2. ເຊັນຊື່ເຂົ້າ-ອອກໃສ່ປຶ້ມ ຫຼື ດຶງຂໍ້ມູນແຍກດ້ວຍມື"]
  S2 --> S3["3. ຂຽນໃບຂໍລາພັກ, OT ແລະ ຂໍເບີກສະຫວັດດີການດ້ວຍເຈ້ຍ"]
  S3 --> S4["4. ຄິດໄລ່ Payroll, ຫັກຊ້າ, SSO & ພາສີດ້ວຍ Excel"]
  S4 --> S5["5. ສັງລວມລາຍງານຜູ້ບໍລິຫານ ແລະ ປະເມີນ KPI ຊັກຊ້າ"]`,
  "fig-3-2-new-system.mmd": `flowchart TD
  N1["1. ຕັ້ງຄ່າ Multi-Org, ພະແນກ, ກະ, ປະເພດລາພັກ & ສະຫວັດດີການກຳນົດເອງ"] --> N2["2. ສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ (QR, GPS+Photo, Kiosk PIN, CSV Import)"]
  N2 --> N3["3. ຂໍລາພັກ (ຕັດໂຄຕ້າ ACID), ຂໍ OT & ຂໍເບີກສະຫວັດດີການອອນລາຍ"]
  N3 --> N4["4. ຄິດໄລ່ Payroll ACID Transaction + ອອກໃບສະລິບ Payslip"]
  N4 --> N5["5. ປະເມີນ KPI, ຝຶກອົບຮົມ, ບັດ QR Code, ລາຍງານ A4 7 ປະເພດ & Audit"]`,
  "fig-3-3-context-diagram.mmd": `flowchart LR
  HR["HR Admin (ADMIN)"] <--> SYS(("0. ລະບົບ HRMS<br/>Multi-Organization"))
  MGR["Manager"] <--> SYS
  EMP["Employee"] <--> SYS`,
  "fig-3-4-phc.mmd": `flowchart TD
  ROOT["ລະບົບ HRMS (Multi-Org)"] --> P1["1.0 ຂໍ້ມູນພື້ນຖານ & ນະໂຍບາຍ"]
  ROOT --> P2["2.0 ການດຳເນີນງານຫຼັກ"]
  ROOT --> P3["3.0 ລາຍງານ & ພິມ A4"]
  P1 --> P1A["ອົງກອນ / ພະແນກ / ຕຳແໜ່ງ / ກະ"]
  P1 --> P1B["ພະນັກງານ / ລາພັກ & ສະຫວັດດີການກຳນົດເອງ"]
  P2 --> P2A["ສະແກນ 4 ຮູບແບບ / ລາພັກ / OT"]
  P2 --> P2B["ສະຫວັດດີການ / Payroll / KPI & ຝຶກອົບຮົມ"]
  P3 --> P3A["ລາຍງານ A4 7 ປະເພດ / ບັດ QR / Payslip / Audit"]`,
  "fig-3-5-dfd-level0.mmd": `flowchart LR
  ADMIN["HR Admin"] <--> P1(("1.0 ຂໍ້ມູນພື້ນຖານ"))
  P1 <--> D1[("D1-D7 Master & Policies")]
  EMP["Employee / Manager"] <--> P2(("2.0 ດຳເນີນງານຫຼັກ"))
  P2 <--> D2[("D8-D13 Attendance/Leave/Payroll")]
  HR["HR / Manager"] <--> P3(("3.0 ລາຍງານ A4 & ບັດ QR"))
  D1 --> P3
  D2 --> P3`,
  "fig-3-6-dfd-l1-p1.mmd": `flowchart LR
  A["HR Admin"] <--> P11(("1.1 ອົງກອນ & ພະແນກ/ຕຳແໜ່ງ")) --> D1[("organizations, departments, positions")]
  A <--> P12(("1.2 ກະ & ພະນັກງານ QR/PIN")) --> D2[("work_shifts, employees")]
  A <--> P13(("1.3 ນະໂຍບາຍລາ & ສະຫວັດດີການ")) --> D3[("leave_types, holidays, welfare_types")]`,
  "fig-3-7-dfd-l1-p2.mmd": `flowchart LR
  E["Employee / Kiosk"] <--> P21(("2.1 ສະແກນ & CSV Import")) --> D8[("attendance_records")]
  E <--> P22(("2.2 ລາພັກ, OT & ສະຫວັດດີການ")) --> D9[("leave_requests, overtime_requests, welfare_claims")]
  H["HR / Manager"] <--> P23(("2.3 Payroll & KPI")) --> D10[("payroll_runs, payroll_items, evaluations")]`,
  "fig-3-8-dfd-l1-p3.mmd": `flowchart LR
  D1[("employees & attendance")] --> P31(("3.1 ລາຍງານພະນັກງານ/ສະແກນ/OT")) --> M["HR / Manager"]
  D2[("leave, welfare & payroll")] --> P32(("3.2 ລາຍງານລາ/ສະຫວັດດີການ/Payroll")) --> M
  D3[("employees, payslip, audit")] --> P33(("3.3 ບັດ QR, Payslip & Audit")) --> U["HR / Employee"]`,
  "fig-3-9-er-diagram.mmd": `erDiagram
  ORGANIZATION ||--o{ DEPARTMENT : has
  ORGANIZATION ||--o{ EMPLOYEE : employs
  DEPARTMENT ||--o{ EMPLOYEE : groups
  POSITION ||--o{ EMPLOYEE : defines
  WORK_SHIFT ||--o{ EMPLOYEE : assigns
  USER ||--o| EMPLOYEE : links
  EMPLOYEE ||--o{ ATTENDANCE_RECORD : logs
  EMPLOYEE ||--o{ LEAVE_REQUEST : submits
  LEAVE_TYPE ||--o{ LEAVE_REQUEST : categorizes
  EMPLOYEE ||--o{ OVERTIME_REQUEST : requests
  EMPLOYEE ||--o{ WELFARE_CLAIM : claims
  WELFARE_TYPE ||--o{ WELFARE_CLAIM : defines
  PAYROLL_RUN ||--o{ PAYROLL_ITEM : contains
  EMPLOYEE ||--o{ PAYROLL_ITEM : receives
  EMPLOYEE ||--o{ PERFORMANCE_EVALUATION : evaluated`,
  "fig-3-10-table-mapping.mmd": `flowchart LR
  ORG["organizations (PK id, UK code)"] --> EMP["employees (PK id, UK qrToken, FK org/dept/pos/shift/user)"]
  EMP --> ATT["attendance_records (UK emp+workDate)"]
  EMP --> LV["leave_balances & leave_requests"]
  EMP --> WF["employee_welfare & welfare_claims"]
  EMP --> PAY["payroll_runs -> payroll_items"]
  EMP --> KPI["performance_evaluations & training_records"]`,
};

async function main() {
  mkdirSync(ASSETS_DIR, { recursive: true });
  const entries = Object.entries(MERMAID_DIAGRAMS);
  for (const [name, code] of entries) {
    writeFileSync(join(ASSETS_DIR, name), code, "utf8");
  }
  console.log(`Rendering ${entries.length} HRMS Mermaid diagrams to PNG...`);

  const browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--no-sandbox"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1400, height: 1000 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    for (const [file, code] of entries) {
      const pngName = file.replace(/\.mmd$/, ".png");
      const pngPath = join(ASSETS_DIR, pngName);

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  html, body { margin: 0; padding: 0; background: #ffffff; font-family: "Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif; }
  #wrap { display: inline-block; padding: 24px 32px; background: #ffffff; }
  .mermaid svg { font-family: "Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif !important; }
</style>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
</head>
<body>
  <div id="wrap"><div class="mermaid">${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div></div>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: "default",
      themeVariables: {
        fontFamily: '"Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif',
        fontSize: "15px",
        primaryColor: "${THEME.css.primaryLight}",
        primaryBorderColor: "${THEME.css.primary}",
        primaryTextColor: "${THEME.css.neutralDark}",
        lineColor: "${THEME.css.neutralBody}",
        secondaryColor: "${THEME.css.accentLight}"
      },
      flowchart: { htmlLabels: true, curve: "basis" },
      er: { useMaxWidth: false }
    });
  </script>
</body>
</html>`;

      await page.setContent(html, { waitUntil: "networkidle" });
      await page.waitForSelector("#wrap svg", { timeout: 15000 });
      await page.waitForTimeout(300);

      await page.locator("#wrap").screenshot({ path: pngPath, type: "png" });
      console.log(`  ✓ ${pngName}`);
    }
  } finally {
    await browser.close();
  }
  console.log("All 14 HRMS Mermaid diagrams rendered successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
