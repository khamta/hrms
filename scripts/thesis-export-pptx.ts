import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import PptxGenJS from "pptxgenjs";
import type { BriefData } from "./thesis/types";
import { THEME } from "./thesis/theme";
import {
  drawContextDiagramSlide,
  drawDfdLevel0Slide,
  drawErDiagramSlide,
  drawOldVsNewSlide,
  drawPhcSlide,
  drawTableMappingSlide,
} from "./thesis/pptx-diagrams";

const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, "docs", "thesis", "assets");
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const BRIEF_PATH = join(ROOT, "PROJECT_BRIEF_TEMPLATE.yaml");

const brief = YAML.parse(readFileSync(BRIEF_PATH, "utf8")) as BriefData;
const H = THEME.hex;
const FONT_LAO = THEME.fonts.lao;
const FONT_EN = THEME.fonts.en;

function pngRatio(path: string): { w: number; h: number } {
  const buf = readFileSync(path);
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  return { w: 16, h: 10 };
}

function addFittedImage(
  slide: PptxGenJS.Slide,
  filename: string,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const fullPath = join(ASSETS_DIR, filename);
  if (!existsSync(fullPath)) return;

  slide.addShape("roundRect", {
    x: boxX - 0.05,
    y: boxY - 0.05,
    w: boxW + 0.1,
    h: boxH + 0.1,
    fill: { color: H.white },
    line: { color: H.neutralBorder, width: 1 },
    rectRadius: 0.08,
  });

  const { w, h } = pngRatio(fullPath);
  const imgRatio = w / h;
  const boxRatio = boxW / boxH;
  let drawW = boxW;
  let drawH = boxH;
  if (imgRatio > boxRatio) drawH = boxW / imgRatio;
  else drawW = boxH * imgRatio;

  slide.addImage({
    path: fullPath,
    x: boxX + (boxW - drawW) / 2,
    y: boxY + (boxH - drawH) / 2,
    w: drawW,
    h: drawH,
  });
}

function addHeader(
  slide: PptxGenJS.Slide,
  title: string,
  subtitle: string,
  slideNo: number,
  total: number
) {
  slide.background = { color: H.surfaceBg };
  slide.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.1, fill: { color: H.primary } });
  slide.addShape("rect", { x: 0, y: 0.1, w: 2.8, h: 0.05, fill: { color: H.accent } });

  slide.addText(title, {
    x: 0.6, y: 0.25, w: 11.5, h: 0.5, fontFace: FONT_LAO, fontSize: 22, bold: true, color: "000000",
  });
  slide.addText(subtitle, {
    x: 0.6, y: 0.74, w: 11.5, h: 0.32, fontFace: FONT_LAO, fontSize: 12, color: H.accent, bold: true,
  });
  slide.addShape("rect", { x: 0.6, y: 1.12, w: 12.133, h: 0.02, fill: { color: H.neutralBorder } });

  slide.addText(`${brief.project.title_lo}  |  ${brief.project.title_en}`, {
    x: 0.6, y: 7.05, w: 10.2, h: 0.3, fontFace: FONT_LAO, fontSize: 9.5, color: H.neutralMuted,
  });
  slide.addText(`${slideNo} / ${total}`, {
    x: 11.6, y: 7.05, w: 1.133, h: 0.3, align: "right", fontFace: FONT_EN, fontSize: 10, bold: true, color: H.primary,
  });
}

function addSectionSlide(pptx: PptxGenJS, badge: string, title: string, subtitle: string) {
  const s = pptx.addSlide();
  s.background = { color: H.primaryDark };
  // Split-panel layout: right panel in primary + gold stripe
  s.addShape("rect", { x: 9.8, y: 0, w: 3.533, h: 7.5, fill: { color: H.primary } });
  s.addShape("rect", { x: 9.58, y: 0, w: 0.22, h: 7.5, fill: { color: H.accent } });

  s.addShape("roundRect", { x: 0.9, y: 2.0, w: 2.6, h: 0.55, fill: { color: H.accent }, rectRadius: 0.1 });
  s.addText(badge, {
    x: 0.9, y: 2.0, w: 2.6, h: 0.55, align: "center", valign: "middle", fontFace: FONT_LAO, fontSize: 14, bold: true, color: H.white,
  });
  s.addText(title, {
    x: 0.9, y: 2.8, w: 8.2, h: 1.4, fontFace: FONT_LAO, fontSize: 34, bold: true, color: H.white,
  });
  s.addText(subtitle, {
    x: 0.9, y: 4.35, w: 8.2, h: 0.8, fontFace: FONT_LAO, fontSize: 15, color: H.primaryTint,
  });
}

function addCard(
  s: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  body: string,
  accent = H.primary
) {
  s.addShape("roundRect", {
    x, y, w, h, fill: { color: H.white }, line: { color: H.neutralBorder, width: 1 }, rectRadius: 0.08,
  });
  // Left-bar accent matching THEME.slideStyle.cardAccent
  s.addShape("rect", { x, y: y + 0.1, w: 0.09, h: h - 0.2, fill: { color: accent } });
  s.addText(title, {
    x: x + 0.24, y: y + 0.12, w: w - 0.36, h: 0.42, fontFace: FONT_LAO, fontSize: 13.5, bold: true, color: "000000",
  });
  s.addText(body, {
    x: x + 0.24, y: y + 0.56, w: w - 0.36, h: h - 0.68, fontFace: FONT_LAO, fontSize: 11, color: "111827", valign: "top",
  });
}

async function main() {
  mkdirSync(EXPORT_DIR, { recursive: true });
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = brief.project.title_en;

  const TOTAL = 26;
  let no = 0;

  // Slide 1: Title Hero Slide (Split-Panel Royal Navy & Gold)
  no++;
  {
    const s = pptx.addSlide();
    s.background = { color: H.primaryDark };
    s.addShape("rect", { x: 9.6, y: 0, w: 3.733, h: 7.5, fill: { color: H.primary } });
    s.addShape("rect", { x: 9.42, y: 0, w: 0.18, h: 7.5, fill: { color: H.accent } });

    s.addShape("roundRect", { x: 0.85, y: 1.2, w: 3.4, h: 0.48, fill: { color: H.accent }, rectRadius: 0.08 });
    s.addText("FINAL PROJECT PRESENTATION", {
      x: 0.85, y: 1.2, w: 3.4, h: 0.48, align: "center", valign: "middle", fontFace: FONT_EN, fontSize: 12, bold: true, color: H.white,
    });
    s.addText(brief.project.title_lo, {
      x: 0.85, y: 2.0, w: 8.2, h: 1.5, fontFace: FONT_LAO, fontSize: 32, bold: true, color: H.white,
    });
    s.addText(brief.project.title_en, {
      x: 0.85, y: 3.65, w: 8.2, h: 0.7, fontFace: FONT_EN, fontSize: 18, bold: true, color: H.accentLight,
    });
    s.addText("Multi-Organization · 4-Mode Attendance Scan · Custom Leave & Welfare Policies · ACID Payroll & KPI", {
      x: 0.85, y: 4.5, w: 8.2, h: 0.8, fontFace: FONT_EN, fontSize: 13, color: H.primaryTint,
    });
    // Right panel highlights
    const highlights = ["Multi-Organization Ready", "4 Attendance Scan Modes", "User-Defined Leave & Welfare", "ACID Payroll & Payslip A4", "Next.js 15 + PostgreSQL 16"];
    highlights.forEach((txt, i) => {
      s.addShape("roundRect", { x: 10.0, y: 1.6 + i * 0.95, w: 2.95, h: 0.72, fill: { color: H.primaryDark }, line: { color: H.accent, width: 1 }, rectRadius: 0.08 });
      s.addText(txt, { x: 10.08, y: 1.6 + i * 0.95, w: 2.8, h: 0.72, align: "center", valign: "middle", fontFace: FONT_EN, fontSize: 11.5, bold: true, color: H.white });
    });
  }

  // Slide 2: Agenda
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "ຫົວຂໍ້ການນຳສະເໜີ (Presentation Agenda)", "ໂຄງສ້າງບົດໂຄງການຄົບທັງ 5 ບົດ ແລະ ການສາທິດລະບົບ", no, TOTAL);
    const items = [
      ["01", "ບົດທີ 1: ບົດນຳສະເໜີ", "ຄວາມເປັນມາ, ຈຸດປະສົງ, ຂອບເຂດ & ຜົນປະໂຫຍດ"],
      ["02", "ບົດທີ 2: ທິດສະດີ & ເຕັກໂນໂລຊີ", "SDLC 7 ໄລຍະ, Next.js 15, Prisma 6, PostgreSQL 16 & RBAC"],
      ["03", "ບົດທີ 3: ວິເຄາະ & ອອກແບບລະບົບ", "6 ແຜນພາບແບບແກ້ໄຂໄດ້: Old/New, Context, PHC, DFD, E-R, Table Mapping"],
      ["04", "ບົດທີ 4: ສາທິດໜ້າຈໍຈິງຂອງລະບົບ", "Login, Dashboard, Multi-Org, ສະແກນ 4 ຮູບແບບ, ລາພັກ, ສະຫວັດດີການ, Payroll & A4"],
      ["05", "ບົດທີ 5: ຜົນ QA, ສະຫຼຸບ & ອະນາຄົດ", "Typecheck 0 errors, Unit Tests 100%, ຈຸດດີ-ຈຸດອ່ອນ & ແນວທາງຕໍ່ຍອດ"],
    ];
    items.forEach(([num, t, d], i) => {
      addCard(s, 0.6, 1.38 + i * 1.08, 12.13, 0.94, `${num}  ${t}`, d, i % 2 === 0 ? H.primary : H.accent);
    });
  }

  // Slide 3: Section Ch1
  no++;
  addSectionSlide(pptx, "ບົດທີ 1", "ບົດນຳສະເໜີ", "ຄວາມເປັນມາ, ບັນຫາປັດຈຸບັນ, ຈຸດປະສົງ ແລະ ຂອບເຂດລະບົບ HRMS");

  // Slide 4: Problems (4 Cards)
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "1.1 ຄວາມເປັນມາ ແລະ ບັນຫາຂອງລະບົບເກົ່າ", "4 ບັນຫາຫຼັກທີ່ພົບໃນການຄຸ້ມຄອງພະນັກງານແບບ Manual", no, TOTAL);
    addCard(s, 0.6, 1.4, 5.85, 2.45, "1. ຂໍ້ມູນພະນັກງານ & ສັນຍາກະແຈກກະຈາຍ", "ເກັບໃນເຈ້ຍ ຫຼື Excel ແຍກຕາມພະແນກ/ສາຂາ ຄົ້ນຫາຊ້າ ແລະ ບໍ່ແຈ້ງເຕືອນສັນຍາໃກ້ໝົດ.", H.danger);
    addCard(s, 6.88, 1.4, 5.85, 2.45, "2. ການລົງເວລາເຂົ້າ-ອອກບໍ່ Real-time", "ບໍ່ສາມາດກວດສອບມາຊ້າ/ກັບກ່ອນໄດ້ທັນທີ ແລະ ມີຄວາມສ່ຽງການລົງເວລາແທນກັນ.", H.danger);
    addCard(s, 0.6, 4.15, 5.85, 2.45, "3. ວັນພັກ & ສະຫວັດດີການຂາດຄວາມຍືດຫຍຸ່ນ", "ໃບຂໍລາພັກເຈ້ຍອະນຸມັດຊ້າ, ນັບໂຄຕ້າຜິດພາດ ແລະ ປັບນະໂຍບາຍສະຫວັດດີການຍາກ.", H.accent);
    addCard(s, 6.88, 4.15, 5.85, 2.45, "4. ຄິດໄລ່ Payroll ດ້ວຍມືໃຊ້ເວລາດົນ", "ຕ້ອງລວມ OT, ສະຫວັດດີການ, ຫັກຊ້າ, SSO & ພາສີດ້ວຍມື ມັກເກີດຂໍ້ຜິດພາດ.", H.accent);
  }

  // Slide 5: Objectives & Scope
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "1.2 ຈຸດປະສົງ ແລະ ຂອບເຂດລະບົບ HRMS", "ລະບົບ Multi-Organization ຄົບ 3 ກຸ່ມໂມດູນ & 3 ລະດັບສິດ", no, TOTAL);
    addCard(s, 0.6, 1.4, 5.85, 5.2, "ຈຸດປະສົງຫຼັກ", "• ພັດທະນາລະບົບ HRMS ຮອງຮັບຫຼາຍອົງກອນ/ສາຂາ\n• ຮອງຮັບສະແກນເຂົ້າ-ອອກຄົບ 4 ຮູບແບບ\n• ໃຫ້ຜູ້ໃຊ້ກຳນົດປະເພດລາພັກ & ສະຫວັດດີການເອງ\n• ຄິດໄລ່ Payroll ACID + ພິມ Payslip & ລາຍງານ A4", H.primary);
    addCard(s, 6.88, 1.4, 5.85, 5.2, "ຂອບເຂດ 3 ກຸ່ມໂມດູນ", "• 1.0 ຂໍ້ມູນພື້ນຖານ (9 ໂມດູນ): Multi-Org, ພະແນກ, ຕຳແໜ່ງ, ກະ/Geofence, ພະນັກງານ, ປະເພດລາພັກ, ວັນພັກ, ປະເພດສະຫວັດດີການ, KPI Catalog\n• 2.0 ດຳເນີນງານ (7 ໂມດູນ + Kiosk): ສະແກນ 4 ແບບ, Import CSV, ລາພັກ, OT, ສະຫວັດດີການ, Payroll, KPI/Training\n• 3.0 ລາຍງານ A4 (7 ປະເພດ) + ບັດ QR + Payslip + Audit", H.accent);
  }

  // Slide 6: Section Ch2
  no++;
  addSectionSlide(pptx, "ບົດທີ 2", "ທິດສະດີ & ເຕັກໂນໂລຊີ", "ສະຖາປັດຕະຍະກຳ Full-Stack, ຄວາມປອດໄພ RBAC ແລະ ACID Transactions");

  // Slide 7: Tech Stack (6 Cards)
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "2.1 ສະຖາປັດຕະຍະກຳເຕັກໂນໂລຊີ (Tech Stack)", "ມາດຕະຖານ Production Web Application", no, TOTAL);
    const techs = [
      ["Next.js 15 & React 19", "App Router, Server Components & REST API Routes 42 ເສັ້ນທາງ"],
      ["TypeScript 5 & Zod", "Static Type Safety 100% ແລະ Validation ທຸກຟອມ/API"],
      ["Prisma ORM 6 & PostgreSQL 16", "21 ຕາຕະລາງ 3NF, Decimal(14,2) & ACID Transactions"],
      ["Auth.js v5 & bcrypt", "JWT Session, ລະຫັດຜ່ານ bcrypt & RBAC 3 ລະດັບ"],
      ["Tailwind CSS v4 & A4 Print", "Royal Navy & Gold Theme + ພິມລາຍງານ/ບັດ QR/Payslip"],
      ["Bun & Docker", "Runtime ຄວາມໄວສູງ (Build/Test) & PostgreSQL Container (5437)"],
    ];
    techs.forEach(([t, b], i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      addCard(s, 0.6 + col * 4.15, 1.45 + row * 2.65, 3.85, 2.35, t, b, row === 0 ? H.primary : H.accent);
    });
  }

  // Slide 8: RBAC, Multi-Org & i18n
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "2.2 RBAC 3 ລະດັບ, Multi-Organization & 4 ພາສາ", "ອອກແບບເພື່ອຄວາມປອດໄພ ແລະ ນຳໃຊ້ໄດ້ກັບຫຼາຍອົງກອນ", no, TOTAL);
    addCard(s, 0.6, 1.45, 3.85, 5.1, "ADMIN (HR Admin)", "• ຈັດການຫຼາຍອົງກອນ/ສາຂາ\n• ກຳນົດປະເພດລາ & ສະຫວັດດີການເອງ\n• Import CSV & ແກ້ໄຂເວລາ\n• ຄິດໄລ່/ອະນຸມັດ Payroll\n• ລາຍງານ A4 & Audit Logs", H.primary);
    addCard(s, 4.74, 1.45, 3.85, 5.1, "MANAGER (ຫົວໜ້າພະແນກ)", "• ເບິ່ງສະຖິຕິການເຂົ້າ-ອອກທີມ\n• ອະນຸມັດລາພັກ, OT & ສະຫວັດດີການ\n• ປະເມີນ KPI & ຝຶກອົບຮົມ\n• ເບິ່ງລາຍງານພະແນກ", H.accent);
    addCard(s, 8.88, 1.45, 3.85, 5.1, "EMPLOYEE (ພະນັກງານ)", "• ສະແກນ QR / GPS+Selfie / Kiosk\n• ຍື່ນຂໍລາພັກ & ເບິ່ງໂຄຕ້າ\n• ຂໍ OT & ຂໍເບີກສະຫວັດດີການ\n• ເບິ່ງ/ພິມ Payslip & ບັດ QR\n• ສະຫຼັບ 4 ພາສາ (lo/th/en/zh)", H.success);
  }

  // Slide 9: Section Ch3
  no++;
  addSectionSlide(pptx, "ບົດທີ 3", "ການວິເຄາະ ແລະ ອອກແບບ", "6 ແຜນພາບສະຖາປັດຕະຍະກຳ & ຖານຂໍ້ມູນແບບແກ້ໄຂໄດ້ໃນ PowerPoint");

  // Slides 10–15: 6 Editable Native PowerPoint Diagram Slides!
  const diagramSlides: Array<[string, string, (s: PptxGenJS.Slide) => void]> = [
    ["3.1 ປຽບທຽບລະບົບເກົ່າ vs ລະບົບໃໝ່ HRMS", "ແຜນພາບແບບ Native Editable Shapes", drawOldVsNewSlide],
    ["3.2 Context Diagram ຂອງລະບົບ HRMS", "ກະແສຂໍ້ມູນລະຫວ່າງ 3 Roles ກັບລະບົບຫຼັກ", drawContextDiagramSlide],
    ["3.3 Process Hierarchy Chart (PHC)", "ໂຄງສ້າງ 3 ກຸ່ມຂະບວນການຫຼັກ (1.0 / 2.0 / 3.0)", drawPhcSlide],
    ["3.4 Data Flow Diagram (Level 0)", "ການເຊື່ອມໂຍງລະຫວ່າງ Entities, Processes ແລະ Data Stores", drawDfdLevel0Slide],
    ["3.5 Entity-Relationship Diagram (E-R Diagram)", "ຄວາມສຳພັນ 1:1, 1:M ແລະ M:M ໃນ PostgreSQL 16", drawErDiagramSlide],
    ["3.6 Table Mapping (21 ຕາຕະລາງ)", "ກົງກັບ prisma/schema.prisma 100%", drawTableMappingSlide],
  ];
  for (const [t, sub, fn] of diagramSlides) {
    no++;
    const s = pptx.addSlide();
    addHeader(s, t, sub, no, TOTAL);
    fn(s);
  }

  // Slide 16: Section Ch4
  no++;
  addSectionSlide(pptx, "ບົດທີ 4", "ສາທິດໜ້າຈໍຈິງຂອງລະບົບ", "ພາບໜ້າຈໍຈິງ 1440×900 ຈາກລະບົບ HRMS ທີ່ພັດທະນາສຳເລັດ");

  // Slides 17–23: Live Screenshots
  const screenPairs: Array<[string, string, string, string, string]> = [
    ["4.1 ໜ້າເຂົ້າສູ່ລະບົບ (Login) & ໜ້າຫຼັກ Dashboard", "RBAC 3 ລະດັບ + KPI Real-time + ຕົວສະຫຼັບ Multi-Org & 4 ພາສາ", "fig-4-1-login.png", "fig-4-2-dashboard.png", ""],
    ["4.2 Multi-Organization & ທະບຽນພະນັກງານ/ສັນຍາ", "ຕັ້ງຄ່າຫຼາຍອົງກອນ/ສາຂາ + ສ້າງ QR Token & ໂຄຕ້າວັນພັກອັດຕະໂນມັດ", "fig-4-3-organizations.png", "fig-4-5-employees.png", ""],
    ["4.3 ນະໂຍບາຍລາພັກ & ສະຫວັດດີການກຳນົດເອງ", "ຜູ້ໃຊ້ສາມາດເພີ່ມ-ປັບແຕ່ງປະເພດວັນພັກ ແລະ ສະຫວັດດີການໄດ້ເອງ", "fig-4-6-leave-types.png", "fig-4-7-welfare-types.png", ""],
    ["4.4 ລະບົບສະແກນເຂົ້າ-ອອກ 3 ໂໝດ & ໜ້າຈໍ Kiosk ເຕັມຈໍ", "QR/Barcode · GPS Geofence + Selfie · Kiosk PIN ໜ້າຫ້ອງການ", "fig-4-8-attendance-scan.png", "fig-4-9-kiosk.png", ""],
    ["4.5 ບັນທຶກເວລາ/Import CSV & ການຂໍລາພັກ/ໂຄຕ້າ", "ນຳເຂົ້າຈາກເຄື່ອງສະແກນລາຍນິ້ວມື/ໃບໜ້າ + ຕັດໂຄຕ້າວັນພັກ ACID", "fig-4-10-attendance-logs.png", "fig-4-11-leave-requests.png", ""],
    ["4.6 ສະຫວັດດີການ & ການຄິດໄລ່ເງິນເດືອນ (Payroll)", "ກວດສອບວົງເງິນສະຫວັດດີການ/ປີ + ຄິດໄລ່ Payroll & Payslip ອັດຕະໂນມັດ", "fig-4-13-welfare.png", "fig-4-14-payroll.png", ""],
    ["4.7 ໃບລາຍງານ A4 (Print-Out) & ໃບສະລິບ Payslip", "ຫົວເອກະສານທາງການລາວອັດຕະໂນມັດຕາມອົງກອນ + ໃບສະລິບເງິນເດືອນ A4", "fig-4-16-report-employees.png", "fig-4-23-payslip.png", ""],
  ];

  for (const [t, sub, imgL, imgR] of screenPairs) {
    no++;
    const s = pptx.addSlide();
    addHeader(s, t, sub, no, TOTAL);
    addFittedImage(s, imgL, 0.6, 1.38, 5.9, 5.2);
    addFittedImage(s, imgR, 6.83, 1.38, 5.9, 5.2);
  }

  // Slide 24: QA & Verification KPIs
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "5.1 ຜົນການທົດສອບ ແລະ ຮັບຮອງຄຸນນະພາບ (QA Gate)", "ຜ່ານທຸກມາດຕະຖານ Production 100%", no, TOTAL);
    addCard(s, 0.6, 1.5, 2.85, 2.5, "Typecheck", "0 Errors\ntsc --noEmit\nStrict TypeScript", H.success);
    addCard(s, 3.7, 1.5, 2.85, 2.5, "Unit Tests", "6 / 6 Passed\n20 Assertions\nGPS/Leave/Payroll/KPI", H.success);
    addCard(s, 6.8, 1.5, 2.85, 2.5, "Production Build", "42 / 42 Routes\nNext.js 15 Build\n0 Errors", H.primary);
    addCard(s, 9.9, 1.5, 2.83, 2.5, "Database & Seed", "21 Tables Synced\nPostgreSQL 16 (5437)\n2 Orgs + 6 Staff", H.accent);
    addCard(s, 0.6, 4.35, 12.13, 2.25, "ຊຸດເອກະສານບົດໂຄງການຄົບວົງຈອນ (Automated Export Pipeline)", "• hrms-thesis.docx — ໄຟລ໌ Word ພ້ອມແຜນພາບແກ້ໄຂໄດ້ & ສາລະບານອັດຕະໂນມັດ\n• hrms-thesis.pdf — ໄຟລ໌ PDF 2-Pass ເລກໜ້າໂຣມັນ/ອາຣາບິກຕົງ 100% + ແຜນພາບ Vector\n• hrms-presentation.pptx — ສະໄລດ໌ 26 ໜ້າ 16:9 Royal Navy & Gold ພ້ອມແຜນພາບແກ້ໄຂໄດ້", H.primary);
  }

  // Slide 25: Conclusion & Future Work
  no++;
  {
    const s = pptx.addSlide();
    addHeader(s, "5.2 ສະຫຼຸບຈຸດດີ, ຂໍ້ຈຳກັດ ແລະ ແນວທາງອະນາຄົດ", "ບົດທີ 5: ການປະເມີນຜົນລວມ", no, TOTAL);
    addCard(s, 0.6, 1.45, 3.85, 5.1, "ຈຸດດີຂອງລະບົບ", "• ໃຊ້ໄດ້ກັບຫຼາຍອົງກອນ (Multi-Org)\n• ກຳນົດວັນພັກ & ສະຫວັດດີການເອງ\n• ສະແກນເຂົ້າ-ອອກຄົບ 4 ຮູບແບບ\n• Payroll ACID & ພິມ A4 ທັນທີ", H.success);
    addCard(s, 4.74, 1.45, 3.85, 5.1, "ຂໍ້ຈຳກັດ", "• ການໃຊ້ GPS/ກ້ອງມືຖືຕ້ອງໃຊ້ HTTPS\n• ເຄື່ອງສະແກນລາຍນິ້ວມືເຊື່ອມຜ່ານ CSV Import (ຍັງບໍ່ຜ່ານ SDK ໂດຍກົງ)", H.accent);
    addCard(s, 8.88, 1.45, 3.85, 5.1, "ແນວທາງອະນາຄົດ", "• Mobile App (Flutter) ແຈ້ງເຕືອນ\n• Bank Payroll Export (BCEL/LDB)\n• Face Recognition AI ໃນ Kiosk\n• ໂມດູນຮັບສະໝັກງານ (ATS)", H.primary);
  }

  // Slide 26: Thank You / Q&A
  no++;
  {
    const s = pptx.addSlide();
    s.background = { color: H.primaryDark };
    s.addShape("rect", { x: 0, y: 6.9, w: 13.333, h: 0.6, fill: { color: H.accent } });
    s.addText("ຂໍຂອບໃຈ  /  Thank You", {
      x: 0.8, y: 2.3, w: 11.73, h: 1.2, align: "center", fontFace: FONT_LAO, fontSize: 44, bold: true, color: H.white,
    });
    s.addText("Q & A — ຍິນດີຮັບຟັງຄຳຖາມ ແລະ ຂໍ້ສະເໜີແນະຈາກຄະນະກຳມະການ", {
      x: 0.8, y: 3.7, w: 11.73, h: 0.7, align: "center", fontFace: FONT_LAO, fontSize: 18, color: H.accentLight,
    });
    s.addText(`${brief.project.title_lo} (${brief.project.title_en})`, {
      x: 0.8, y: 4.8, w: 11.73, h: 0.5, align: "center", fontFace: FONT_LAO, fontSize: 13, color: H.primaryTint,
    });
  }

  const outPath = join(EXPORT_DIR, `${brief.project.slug}-presentation.pptx`);
  try {
    await pptx.writeFile({ fileName: outPath });
    console.log(`✓ Exported HRMS PPTX (${TOTAL} slides): ${outPath}`);
  } catch (err) {
    const fallback = join(EXPORT_DIR, `${brief.project.slug}-presentation-${Date.now()}.pptx`);
    await pptx.writeFile({ fileName: fallback });
    console.log(`✓ Exported HRMS PPTX (fallback due to open file): ${fallback}`, err);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
