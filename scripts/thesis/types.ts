export type DocBlock =
  | { type: "chapter"; no: string; title: string; first?: boolean }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "para"; text: string; bold?: boolean; indent?: boolean }
  | { type: "bullet"; text: string; level?: number }
  | { type: "numbered"; prefix: string; text: string; level?: number }
  | { type: "code"; lines: string[] }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][]; colWidths?: number[] }
  | { type: "figure"; file: string; caption: string; maxW?: number; maxH?: number }
  | { type: "gantt"; caption: string }
  | { type: "pageBreak" };

export interface BriefData {
  project: {
    slug: string;
    title_lo: string;
    title_en: string;
    business_type?: string;
    default_locale?: string;
    report_language?: string;
  };
  platform?: {
    type: string;
    stack: string;
    database: string;
    db_port: number;
  };
}
