import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LeaderType,
  NumberFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageReference,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TabStopPosition,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import type { BriefData, DocBlock } from "./thesis/types";
import { THEME } from "./thesis/theme";
import { buildChapter1 } from "./thesis/content/ch1-intro";
import { buildChapter2 } from "./thesis/content/ch2-theory";
import { buildChapter3 } from "./thesis/content/ch3-system";
import { buildChapter4 } from "./thesis/content/ch4-manual";
import { buildChapter5 } from "./thesis/content/ch5-back";
import { ABBREVIATIONS, extractFrontMatterLists } from "./thesis/content/front-matter";
import { buildEditableWordDiagram } from "./thesis/docx-diagrams";

const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, "docs", "thesis", "assets");
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const BRIEF_PATH = join(ROOT, "PROJECT_BRIEF_TEMPLATE.yaml");

const brief = YAML.parse(readFileSync(BRIEF_PATH, "utf8")) as BriefData;
const H = THEME.hex;
const FONT_LAO = THEME.fonts.lao;
const FONT_EN = THEME.fonts.en;

const PAGE_MARGINS = {
  top: convertMillimetersToTwip(25),
  right: convertMillimetersToTwip(25),
  bottom: convertMillimetersToTwip(25),
  left: convertMillimetersToTwip(35),
};
const PAGE_SIZE_A4 = {
  width: convertMillimetersToTwip(210),
  height: convertMillimetersToTwip(297),
};

function smartRuns(
  text: string,
  opts?: { size?: number; bold?: boolean; italics?: boolean; color?: string; mono?: boolean }
): TextRun[] {
  const size = opts?.size ?? 24;
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments.map((seg) => {
    const isLao = /[\u0E80-\u0EFF]/.test(seg);
    return new TextRun({
      text: seg,
      size,
      bold: opts?.bold,
      italics: opts?.italics,
      color: opts?.color,
      font: isLao
        ? { name: FONT_LAO, ascii: FONT_LAO, hAnsi: FONT_LAO, cs: FONT_LAO, eastAsia: FONT_LAO }
        : {
            name: opts?.mono ? "Consolas" : FONT_EN,
            ascii: opts?.mono ? "Consolas" : FONT_EN,
            hAnsi: opts?.mono ? "Consolas" : FONT_EN,
            cs: FONT_LAO,
          },
    });
  });
}

function p(
  text: string,
  opts?: {
    size?: number;
    bold?: boolean;
    italics?: boolean;
    color?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    indentFirstLineMm?: number;
    indentLeftMm?: number;
    spaceBefore?: number;
    spaceAfter?: number;
    pageBreakBefore?: boolean;
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
  }
): Paragraph {
  return new Paragraph({
    children: smartRuns(text, { size: opts?.size, bold: opts?.bold, italics: opts?.italics, color: opts?.color ?? "000000" }),
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    heading: opts?.heading,
    pageBreakBefore: opts?.pageBreakBefore,
    indent:
      opts?.indentFirstLineMm || opts?.indentLeftMm
        ? {
            firstLine: opts?.indentFirstLineMm ? convertMillimetersToTwip(opts.indentFirstLineMm) : undefined,
            left: opts?.indentLeftMm ? convertMillimetersToTwip(opts.indentLeftMm) : undefined,
          }
        : undefined,
    spacing: { before: opts?.spaceBefore ?? 0, after: opts?.spaceAfter ?? 110, line: 312 },
  });
}

function readPngDimensions(buf: Buffer): { width: number; height: number } {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  return { width: 1200, height: 750 };
}

function styledTable(headers: string[], rows: string[][], colWidthsPct?: number[]): Table {
  const border = { style: BorderStyle.SINGLE, size: 6, color: H.neutralBorder };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h, idx) =>
        new TableCell({
          borders,
          width: colWidthsPct ? { size: colWidthsPct[idx], type: WidthType.PERCENTAGE } : undefined,
          shading: { type: ShadingType.CLEAR, fill: H.primary },
          margins: { top: 80, bottom: 80, left: 90, right: 90 },
          children: [p(h, { size: 20, bold: true, color: H.white, align: AlignmentType.CENTER, spaceAfter: 0 })],
        })
    ),
  });

  const bodyRows = rows.map(
    (row, rIdx) =>
      new TableRow({
        children: row.map(
          (cell, idx) =>
            new TableCell({
              borders,
              width: colWidthsPct ? { size: colWidthsPct[idx], type: WidthType.PERCENTAGE } : undefined,
              shading: rIdx % 2 === 1 ? { type: ShadingType.CLEAR, fill: H.surfaceBg } : undefined,
              margins: { top: 60, bottom: 60, left: 85, right: 85 },
              children: [
                p(cell, {
                  size: 19,
                  align: idx === 0 && cell.length <= 4 ? AlignmentType.CENTER : AlignmentType.LEFT,
                  spaceAfter: 0,
                }),
              ],
            })
        ),
      })
  );

  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] });
}

function buildGanttTable(): Table {
  const months = ["ກ.ຍ", "ຕ.ລ", "ພ.ຈ", "ທ.ວ", "ມ.ກ", "ກ.ພ", "ມ.ນ", "ເມ.ສ", "ພ.ພ", "ມິ.ຖ"];
  const activities: Array<{ no: string; name: string; active: number[] }> = [
    { no: "1", name: "ສຶກສາຫົວຂໍ້ ແລະ ເກັບກຳຄວາມຕ້ອງການລະບົບ HRMS", active: [0, 1] },
    { no: "2", name: "ວິເຄາະລະບົບປັດຈຸບັນ, RBAC 3 ລະດັບ & Multi-Org", active: [1, 2] },
    { no: "3", name: "ສ້າງ Context Diagram, PHC, DFD Level 0 & Level 1", active: [2, 3] },
    { no: "4", name: "ອອກແບບ E-R Diagram, Table Mapping & Data Dictionary 21 ຕາຕະລາງ", active: [3, 4] },
    { no: "5", name: "ພັດທະນາໂມດູນກຸ່ມ 1.0 (Multi-Org, Leave/Welfare Policies)", active: [4, 5] },
    { no: "6", name: "ພັດທະນາລະບົບສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ & Kiosk", active: [5, 6] },
    { no: "7", name: "ພັດທະນາລະບົບລາພັກ, OT, ສະຫວັດດີການ & Payroll ACID", active: [6, 7] },
    { no: "8", name: "ພັດທະນາ KPI/ຝຶກອົບຮົມ, ບັດ QR Code & ລາຍງານ A4 7 ປະເພດ", active: [7, 8] },
    { no: "9", name: "ທົດສອບ QA Gate (Typecheck, Unit Tests, Build) & ຂຽນເລັ່ມ", active: [8, 9] },
    { no: "10", name: "ປ້ອງກັນບົດໂຄງການຈົບຊັ້ນ (Final Defense)", active: [9] },
  ];

  const border = { style: BorderStyle.SINGLE, size: 6, color: H.neutralBorder };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        borders,
        width: { size: 7, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: H.primary },
        children: [p("ລ/ດ", { size: 19, bold: true, color: H.white, align: AlignmentType.CENTER, spaceAfter: 0 })],
      }),
      new TableCell({
        borders,
        width: { size: 43, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: H.primary },
        children: [p("ກິດຈະກຳການດຳເນີນງານ", { size: 19, bold: true, color: H.white, align: AlignmentType.CENTER, spaceAfter: 0 })],
      }),
      ...months.map(
        (m) =>
          new TableCell({
            borders,
            width: { size: 5, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: H.primary },
            children: [p(m, { size: 18, bold: true, color: H.white, align: AlignmentType.CENTER, spaceAfter: 0 })],
          })
      ),
    ],
  });

  const bodyRows = activities.map(
    (act) =>
      new TableRow({
        children: [
          new TableCell({ borders, children: [p(act.no, { size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })] }),
          new TableCell({
            borders,
            margins: { left: 60, right: 60 },
            children: [p(act.name, { size: 19, align: AlignmentType.LEFT, spaceAfter: 0 })],
          }),
          ...months.map(
            (_, idx) =>
              new TableCell({
                borders,
                shading: act.active.includes(idx) ? { type: ShadingType.CLEAR, fill: H.accent } : undefined,
                children: [p("", { size: 18, spaceAfter: 0 })],
              })
          ),
        ],
      })
  );

  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] });
}

function tocDotLine(
  label: string,
  opts: { indentMm?: number; bold?: boolean; staticPage?: string; bookmarkId?: string }
): Paragraph {
  const children: Array<TextRun | PageReference> = [
    ...smartRuns(label, { size: 22, bold: opts.bold, color: "000000" }),
    new TextRun({ text: "\t", font: FONT_EN, size: 22, color: "000000" }),
  ];
  if (opts.bookmarkId) {
    children.push(new PageReference(opts.bookmarkId));
  } else if (opts.staticPage) {
    children.push(new TextRun({ text: opts.staticPage, font: FONT_EN, size: 22, bold: opts.bold, color: "000000" }));
  }

  return new Paragraph({
    indent: opts.indentMm ? { left: convertMillimetersToTwip(opts.indentMm) } : undefined,
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX, leader: LeaderType.DOT }],
    spacing: { before: 20, after: 60, line: 280 },
    children,
  });
}

function renderBlocks(blocks: DocBlock[]): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  let tocIdx = 0;
  let tblIdx = 0;
  let figIdx = 0;

  for (const b of blocks) {
    switch (b.type) {
      case "chapter": {
        tocIdx++;
        const bmId = `toc_${tocIdx}`;
        out.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            pageBreakBefore: !b.first,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 80, after: 220, line: 312 },
            children: [
              new Bookmark({
                id: bmId,
                children: [
                  ...smartRuns(b.no, { size: 32, bold: true, color: "000000" }),
                  new TextRun({ break: 1 }),
                  ...smartRuns(b.title, { size: 32, bold: true, color: "000000" }),
                ],
              }),
            ],
          })
        );
        break;
      }
      case "h2": {
        tocIdx++;
        out.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100, line: 312 },
            children: [
              new Bookmark({
                id: `toc_${tocIdx}`,
                children: smartRuns(b.text, { size: 26, bold: true, color: "000000" }),
              }),
            ],
          })
        );
        break;
      }
      case "h3": {
        tocIdx++;
        out.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 160, after: 80, line: 312 },
            children: [
              new Bookmark({
                id: `toc_${tocIdx}`,
                children: smartRuns(b.text, { size: 24, bold: true, color: "000000" }),
              }),
            ],
          })
        );
        break;
      }
      case "para":
        out.push(p(b.text, { bold: b.bold, color: "000000", indentFirstLineMm: b.indent ? 12 : undefined }));
        break;
      case "bullet":
        out.push(p(`- ${b.text}`, { color: "000000", indentLeftMm: 10, spaceAfter: 70 }));
        break;
      case "numbered":
        out.push(p(`${b.prefix} ${b.text}`, { color: "000000", indentLeftMm: 10, spaceAfter: 70 }));
        break;
      case "code": {
        const thin = { style: BorderStyle.SINGLE, size: 6, color: H.neutralBorder };
        const leftBar = { style: BorderStyle.SINGLE, size: 24, color: "000000" };
        out.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    borders: { top: thin, bottom: thin, right: thin, left: leftBar },
                    shading: { type: ShadingType.CLEAR, fill: "F1F5F9" },
                    margins: { top: 80, bottom: 80, left: 120, right: 100 },
                    children: b.lines.map(
                      (line) =>
                        new Paragraph({
                          spacing: { before: 0, after: 20, line: 240 },
                          children: smartRuns(line || " ", { size: 19, color: "000000", mono: true }),
                        })
                    ),
                  }),
                ],
              }),
            ],
          })
        );
        out.push(p("", { spaceAfter: 60 }));
        break;
      }
      case "gantt": {
        tblIdx++;
        out.push(
          new Paragraph({
            spacing: { before: 120, after: 80 },
            children: [
              new Bookmark({
                id: `tbl_${tblIdx}`,
                children: smartRuns(b.caption, { size: 22, bold: true, color: "000000" }),
              }),
            ],
          })
        );
        out.push(buildGanttTable());
        break;
      }
      case "table": {
        if (b.caption) {
          tblIdx++;
          out.push(
            new Paragraph({
              spacing: { before: 140, after: 80 },
              children: [
                new Bookmark({
                  id: `tbl_${tblIdx}`,
                  children: smartRuns(b.caption, { size: 22, bold: true, color: "000000" }),
                }),
              ],
            })
          );
        }
        out.push(styledTable(b.headers, b.rows, b.colWidths));
        out.push(p("", { spaceAfter: 60 }));
        break;
      }
      case "figure": {
        figIdx++;
        const bmId = `fig_${figIdx}`;
        const editable = buildEditableWordDiagram(b.file);
        if (editable) {
          out.push(...editable);
        } else {
          const imgPath = join(ASSETS_DIR, b.file);
          if (existsSync(imgPath)) {
            const buf = readFileSync(imgPath);
            const { width, height } = readPngDimensions(buf);
            const maxW = b.maxW ?? 520;
            const maxH = b.maxH ?? 310;
            const scale = Math.min(maxW / width, maxH / height, 1);
            out.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 60 },
                children: [
                  new ImageRun({
                    data: buf,
                    transformation: { width: Math.round(width * scale), height: Math.round(height * scale) },
                    type: "png",
                  }),
                ],
              })
            );
          }
        }
        out.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 160 },
            children: [
              new Bookmark({
                id: bmId,
                children: smartRuns(b.caption, { size: 22, bold: true, color: "000000" }),
              }),
            ],
          })
        );
        break;
      }
      case "pageBreak":
        out.push(new Paragraph({ children: [new PageBreak()] }));
        break;
    }
  }
  return out;
}

function buildFrontMatter(mainBlocks: DocBlock[]): Array<Paragraph | Table> {
  const lists = extractFrontMatterLists(mainBlocks);
  const out: Array<Paragraph | Table> = [];

  // i. Lao Abstract
  out.push(p("ບົດຄັດຫຍໍ້", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 200 }));
  out.push(
    p(
      `ບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ມີຈຸດປະສົງເພື່ອວິເຄາະ, ອອກແບບ ແລະ ພັດທະນາ ${brief.project.title_lo} ໃນຮູບແບບ Multi-Organization Web Application ທີ່ສາມາດນຳໃຊ້ໄດ້ກັບຫຼາຍອົງກອນ/ສາຂາ ເພື່ອແກ້ໄຂຂໍ້ຈຳກັດຂອງການຄຸ້ມຄອງພະນັກງານດ້ວຍເຈ້ຍ ແລະ Excel.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      "ລະບົບຮອງຮັບການສະແກນເຂົ້າ-ອອກວຽກ 4 ຮູບແບບ (QR/Barcode, GPS Geofence + ຖ່າຍຮູບ, Kiosk PIN ແລະ Import CSV), ການກຳນົດປະເພດວັນພັກ ແລະ ສະຫວັດດີການໄດ້ເອງຕາມນະໂຍບາຍອົງກອນ, ການຂໍ/ອະນຸມັດລາພັກ & OT, ການຄິດໄລ່ເງິນເດືອນ (Payroll) ພາຍໃນ ACID Transaction, ການປະເມີນ KPI/ຝຶກອົບຮົມ, ບັດພະນັກງານ QR Code, ໃບສະລິບ Payslip ແລະ ລາຍງານທາງການ A4 7 ປະເພດ.",
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      "ພັດທະນາດ້ວຍ Next.js 15, React 19, TypeScript, Tailwind CSS v4, Auth.js v5 (RBAC 3 ລະດັບ), Prisma ORM 6, PostgreSQL 16 ແລະ Bun ພ້ອມຮອງຮັບ 4 ພາສາ (lo, th, en, zh).",
      { indentFirstLineMm: 12 }
    )
  );

  // ii. English Abstract
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("Abstract", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 200 }));
  out.push(
    p(
      `This project analyzes, designs, and develops the ${brief.project.title_en} as a Multi-Organization full-stack web application adaptable to multiple companies and branches. The system modernizes employee lifecycle administration, attendance tracking, leave and welfare policies, payroll processing, and performance management.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      "Key capabilities include 4 attendance check-in/out methods (QR/Barcode scanning, GPS geofencing with selfie photo, standalone office Kiosk PIN mode, and biometric CSV import / HR manual entry), user-customizable leave types and welfare policies, ACID-compliant payroll calculation with printable A4 payslips, KPI evaluations, training tracking, QR employee ID cards, 7 official A4 reports, and comprehensive audit logging.",
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      "Implemented with Next.js 15, React 19, TypeScript, Tailwind CSS v4, Auth.js v5 (3-role RBAC), Prisma ORM 6, PostgreSQL 16, and Bun with 4-language support (lo, th, en, zh), passing all typecheck, unit test, and production build gates.",
      { indentFirstLineMm: 12 }
    )
  );

  // iii. Acknowledgements
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ຄຳສະແດງຄວາມຂອບໃຈ", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 200 }));
  out.push(
    p(
      "ບົດໂຄງການສະບັບນີ້ໄດ້ສຳເລັດລົງດ້ວຍດີ ກໍຍ້ອນໄດ້ຮັບຄຳປຶກສາ, ການຊີ້ນຳ ແລະ ຄວາມຊ່ວຍເຫຼືອຈາກອາຈານຜູ້ນຳພາ, ຄະນະຄູອາຈານ, ໝູ່ເພື່ອນ ແລະ ພາກສ່ວນທີ່ກ່ຽວຂ້ອງທຸກທ່ານທີ່ໃຫ້ຂໍ້ມູນຄວາມຕ້ອງການຕົວຈິງດ້ານການຄຸ້ມຄອງບຸກຄະລາກອນ.",
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      "ຂໍອວຍພອນໄຊອັນປະເສີດມາຍັງບັນດາຄູອາຈານ ແລະ ທຸກທ່ານຈົ່ງມີສຸຂະພາບແຂງແຮງ ແລະ ປະສົບຜົນສຳເລັດໃນໜ້າທີ່ວຽກງານຕະຫຼອດໄປ.",
      { indentFirstLineMm: 12 }
    )
  );

  // iv. TOC
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານ", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 22, bold: true, align: AlignmentType.RIGHT, spaceAfter: 80 }));
  let bodyHeadingCounter = 0;
  for (const item of lists.toc) {
    if (item.page !== undefined) {
      out.push(tocDotLine(item.label, { staticPage: item.page }));
    } else if (item.label === "ເອກະສານອ້າງອີງ") {
      out.push(tocDotLine(item.label, { bold: true, bookmarkId: "bm_refs" }));
    } else {
      bodyHeadingCounter++;
      out.push(
        tocDotLine(item.label, {
          indentMm: item.level === 0 ? 0 : item.level === 1 ? 8 : 16,
          bold: item.level === 0,
          bookmarkId: `toc_${bodyHeadingCounter}`,
        })
      );
    }
  }

  // List of Tables
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານຕາຕະລາງ", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 22, bold: true, align: AlignmentType.RIGHT, spaceAfter: 80 }));
  lists.tables.forEach((tb, idx) => {
    out.push(tocDotLine(`${tb.code}  ${tb.title}`, { bookmarkId: `tbl_${idx + 1}` }));
  });

  // List of Figures
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານຮູບພາບ", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 22, bold: true, align: AlignmentType.RIGHT, spaceAfter: 80 }));
  lists.figures.forEach((fg, idx) => {
    out.push(tocDotLine(`${fg.code}  ${fg.title}`, { bookmarkId: `fig_${idx + 1}` }));
  });

  // Abbreviations
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("Abbreviations", { size: 30, bold: true, color: "000000", align: AlignmentType.CENTER, spaceAfter: 180 }));
  const noBorder = { style: BorderStyle.NONE, size: 0, color: H.white };
  const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
  out.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: ABBREVIATIONS.map(
        ([abbr, full]) =>
          new TableRow({
            children: [
              new TableCell({ borders: noBorders, width: { size: 24, type: WidthType.PERCENTAGE }, children: [p(abbr, { size: 22, bold: true, spaceAfter: 40 })] }),
              new TableCell({ borders: noBorders, width: { size: 8, type: WidthType.PERCENTAGE }, children: [p("=", { size: 22, align: AlignmentType.CENTER, spaceAfter: 40 })] }),
              new TableCell({ borders: noBorders, width: { size: 68, type: WidthType.PERCENTAGE }, children: [p(full, { size: 22, spaceAfter: 40 })] }),
            ],
          })
      ),
    })
  );

  return out;
}

function buildBackMatter(): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      pageBreakBefore: true,
      spacing: { after: 220, line: 312 },
      children: [new Bookmark({ id: "bm_refs", children: smartRuns("ເອກະສານອ້າງອີງ", { size: 30, bold: true, color: "000000" }) })],
    })
  );
  const refs = [
    "Dennis, A., Wixom, B. H., & Roth, R. M. (2021). Systems Analysis and Design (8th ed.). Wiley.",
    "Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7th ed.). Pearson.",
    "Dessler, G. (2020). Human Resource Management (16th ed.). Pearson.",
    "Vercel Inc. (2025). Next.js 15 Documentation — App Router & Server Components. https://nextjs.org/docs",
    "Meta Platforms, Inc. (2025). React 19 Official Documentation. https://react.dev",
    "Prisma Data, Inc. (2025). Prisma ORM 6 Documentation. https://www.prisma.io/docs",
    "The PostgreSQL Global Development Group. (2025). PostgreSQL 16 Official Documentation. https://www.postgresql.org/docs",
    "Auth.js Contributors. (2025). Auth.js v5 Documentation. https://authjs.dev",
    "Tailwind Labs Inc. (2025). Tailwind CSS v4 Documentation. https://tailwindcss.com/docs",
  ];
  refs.forEach((r, idx) => {
    out.push(p(`${idx + 1}. ${r}`, { size: 22, align: AlignmentType.LEFT, indentLeftMm: 6, spaceAfter: 100 }));
  });
  return out;
}

async function main() {
  mkdirSync(EXPORT_DIR, { recursive: true });
  const mainBodyBlocks: DocBlock[] = [
    ...buildChapter1(brief),
    ...buildChapter2(),
    ...buildChapter3(brief),
    ...buildChapter4(),
    ...buildChapter5(brief),
  ];

  const doc = new Document({
    title: brief.project.title_en,
    description: brief.project.title_lo,
    features: { updateFields: true },
    styles: {
      default: {
        document: {
          run: {
            font: { name: FONT_EN, ascii: FONT_EN, hAnsi: FONT_EN, cs: FONT_LAO, eastAsia: FONT_LAO },
            size: 24,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: PAGE_SIZE_A4,
            margin: PAGE_MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_EN, size: 22 })],
              }),
            ],
          }),
        },
        children: buildFrontMatter(mainBodyBlocks),
      },
      {
        properties: {
          page: {
            size: PAGE_SIZE_A4,
            margin: PAGE_MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_EN, size: 22 })],
              }),
            ],
          }),
        },
        children: [...renderBlocks(mainBodyBlocks), ...buildBackMatter()],
      },
    ],
  });

  const outPath = join(EXPORT_DIR, `${brief.project.slug}-thesis.docx`);
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(outPath, buffer);
  console.log(`✓ Exported HRMS DOCX: ${outPath} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
