/**
 * Single Source of Truth for HRMS THEME_CONFIG — Preset B: Royal Navy & Gold
 * Used across Mermaid diagrams, Word (.docx), PDF (.pdf), and PowerPoint (.pptx).
 */
export const THEME = {
  presetName: "Royal Navy & Gold",
  fonts: {
    lao: "Phetsarath OT",
    en: "Times New Roman",
    mono: "Consolas",
  },
  // Hex WITHOUT leading '#' for docx & pptxgenjs
  hex: {
    primary: "1E3A8A",
    primaryDark: "172554",
    primaryLight: "EFF6FF",
    primaryTint: "DBEAFE",
    accent: "D97706",
    accentLight: "FEF3C7",
    neutralDark: "0F172A",
    neutralBody: "334155",
    neutralMuted: "64748B",
    neutralBorder: "CBD5E1",
    surfaceBg: "F8FAFC",
    white: "FFFFFF",
    danger: "DC2626",
    dangerLight: "FEE2E2",
    success: "059669",
    successLight: "D1FAE5",
  },
  // Hex WITH leading '#' for HTML/CSS & Mermaid
  css: {
    primary: "#1E3A8A",
    primaryDark: "#172554",
    primaryLight: "#EFF6FF",
    primaryTint: "#DBEAFE",
    accent: "#D97706",
    accentLight: "#FEF3C7",
    neutralDark: "#0F172A",
    neutralBody: "#334155",
    neutralMuted: "#64748B",
    neutralBorder: "#CBD5E1",
    surfaceBg: "#F8FAFC",
    white: "#FFFFFF",
    danger: "#DC2626",
    dangerLight: "#FEE2E2",
    success: "#059669",
    successLight: "#D1FAE5",
  },
  boxStyle: {
    variant: "left-accent" as const,
    borderRadiusPx: 8,
    fillMode: "tinted" as const,
  },
  tableStyle: {
    headerBg: "1E3A8A",
    headerText: "FFFFFF",
    zebraBg: "F8FAFC",
    borderColor: "CBD5E1",
    ganttBarColor: "D97706",
  },
  headerStyle: {
    chapterStyle: "classic-academic" as const,
    chapterColor: "000000",
    h2Color: "000000",
    h3Color: "000000",
    textColor: "000000",
  },
  slideStyle: {
    layoutTheme: "split-panel" as const,
    titleSlideBg: "dark" as const,
    sectionDividerBg: "dark" as const,
    cardAccent: "left-bar" as const,
  },
};
