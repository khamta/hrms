import type { DocBlock } from "../types";

export interface TocEntry {
  level: 0 | 1 | 2;
  label: string;
  page?: string;
}

export interface CaptionEntry {
  code: string;
  title: string;
  page?: string;
}

export const ABBREVIATIONS: Array<[string, string]> = [
  ["ACID", "Atomicity, Consistency, Isolation, Durability"],
  ["API", "Application Programming Interface"],
  ["CRUD", "Create, Read, Update, Delete"],
  ["CSV", "Comma-Separated Values"],
  ["DBMS", "Database Management System"],
  ["DFD", "Data Flow Diagram"],
  ["E-R Model", "Entity-Relationship Model"],
  ["FK", "Foreign Key"],
  ["GPS", "Global Positioning System"],
  ["GUI", "Graphical User Interface"],
  ["HRMS", "Human Resource Management System"],
  ["i18n", "Internationalization (lo, th, en, zh)"],
  ["KPI", "Key Performance Indicator"],
  ["ORM", "Object-Relational Mapping (Prisma ORM)"],
  ["OT", "Overtime"],
  ["PDF", "Portable Document Format"],
  ["PHC", "Process Hierarchy Chart"],
  ["PIN", "Personal Identification Number"],
  ["PK", "Primary Key"],
  ["QR Code", "Quick Response Code"],
  ["RBAC", "Role-Based Access Control"],
  ["RDBMS", "Relational Database Management System"],
  ["SDLC", "System Development Life Cycle"],
  ["SSO", "Social Security Organization"],
  ["UK", "Unique Key"],
];

export function extractFrontMatterLists(mainBlocks: DocBlock[]): {
  toc: TocEntry[];
  tables: CaptionEntry[];
  figures: CaptionEntry[];
} {
  const toc: TocEntry[] = [
    { level: 0, label: "ບົດຄັດຫຍໍ້ພາສາລາວ", page: "i" },
    { level: 0, label: "ບົດຄັດຫຍໍ້ພາສາອັງກິດ (Abstract)", page: "ii" },
    { level: 0, label: "ຄຳສະແດງຄວາມຂອບໃຈ", page: "iii" },
    { level: 0, label: "ສາລະບານ", page: "iv" },
    { level: 0, label: "ສາລະບານຕາຕະລາງ", page: "vii" },
    { level: 0, label: "ສາລະບານຮູບພາບ", page: "viii" },
    { level: 0, label: "ສາລະບານຄຳຫຍໍ້ (Abbreviations)", page: "x" },
  ];

  const tables: CaptionEntry[] = [];
  const figures: CaptionEntry[] = [];

  for (const b of mainBlocks) {
    if (b.type === "chapter") {
      toc.push({ level: 0, label: `${b.no} ${b.title}` });
    } else if (b.type === "h2") {
      toc.push({ level: 1, label: b.text });
    } else if (b.type === "h3") {
      const clean = b.text.replace(/\s*\(\/[^)]*\)\s*$/, "");
      toc.push({ level: 2, label: clean });
    } else if (b.type === "gantt") {
      const m = b.caption.match(/^(ຕາຕະລາງທີ\s+[\d.]+)\s+(.+)$/);
      if (m) tables.push({ code: m[1], title: m[2] });
      else tables.push({ code: "ຕາຕະລາງທີ 1.1", title: b.caption });
    } else if (b.type === "table" && b.caption) {
      const m = b.caption.match(/^(ຕາຕະລາງທີ\s+[\d.]+)\s+(.+)$/);
      if (m) tables.push({ code: m[1], title: m[2] });
      else tables.push({ code: "", title: b.caption });
    } else if (b.type === "figure") {
      const m = b.caption.match(/^(ຮູບທີ\s+[\d.]+)\s+(.+)$/);
      if (m) figures.push({ code: m[1], title: m[2] });
      else figures.push({ code: "", title: b.caption });
    }
  }

  toc.push({ level: 0, label: "ເອກະສານອ້າງອີງ" });
  return { toc, tables, figures };
}
