import type { Role } from "@prisma/client";

export interface NavItem {
  key: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "Building2"
    | "Network"
    | "Briefcase"
    | "Clock"
    | "MapPin"
    | "Users"
    | "CalendarCog"
    | "CalendarDays"
    | "HeartHandshake"
    | "Award"
    | "ScanLine"
    | "ClipboardCheck"
    | "CalendarOff"
    | "Timer"
    | "Gift"
    | "Wallet"
    | "TrendingUp"
    | "FileBarChart"
    | "IdCard"
    | "UserCog"
    | "ShieldCheck";
  roles: Role[];
}

export interface NavGroup {
  groupKey: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    groupKey: "nav.overview",
    items: [
      {
        key: "nav.dashboard",
        href: "/",
        icon: "LayoutDashboard",
        roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
      },
    ],
  },
  {
    // Group 1.0: Master Data & Custom Policies
    groupKey: "nav.groupMaster",
    items: [
      { key: "nav.organizations", href: "/organizations", icon: "Building2", roles: ["ADMIN"] },
      { key: "nav.departments", href: "/departments", icon: "Network", roles: ["ADMIN", "MANAGER"] },
      { key: "nav.positions", href: "/positions", icon: "Briefcase", roles: ["ADMIN", "MANAGER"] },
      { key: "nav.workShifts", href: "/work-shifts", icon: "Clock", roles: ["ADMIN", "MANAGER"] },
      { key: "nav.scanZones", href: "/scan-zones", icon: "MapPin", roles: ["ADMIN"] },
      { key: "nav.employees", href: "/employees", icon: "Users", roles: ["ADMIN", "MANAGER"] },
      { key: "nav.leaveTypes", href: "/leave-types", icon: "CalendarCog", roles: ["ADMIN"] },
      { key: "nav.holidays", href: "/holidays", icon: "CalendarDays", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.welfareTypes", href: "/welfare-types", icon: "HeartHandshake", roles: ["ADMIN"] },
      { key: "nav.kpiCatalog", href: "/kpi-catalog", icon: "Award", roles: ["ADMIN", "MANAGER"] },
    ],
  },
  {
    // Group 2.0: Core Operations & Workflows
    groupKey: "nav.groupTransactions",
    items: [
      { key: "nav.attendanceScan", href: "/attendance-scan", icon: "ScanLine", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.attendanceLogs", href: "/attendance-logs", icon: "ClipboardCheck", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.leaveRequests", href: "/leave-requests", icon: "CalendarOff", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.overtimeRequests", href: "/overtime-requests", icon: "Timer", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.welfareBenefits", href: "/welfare-benefits", icon: "Gift", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.payroll", href: "/payroll", icon: "Wallet", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
      { key: "nav.performance", href: "/performance", icon: "TrendingUp", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
    ],
  },
  {
    // Group 3.0: Printable Reports & Cards
    groupKey: "nav.groupReports",
    items: [
      { key: "nav.reportsHub", href: "/reports", icon: "FileBarChart", roles: ["ADMIN", "MANAGER"] },
      { key: "nav.idCards", href: "/reports/id-cards", icon: "IdCard", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
    ],
  },
  {
    groupKey: "nav.groupSystem",
    items: [
      { key: "nav.users", href: "/users", icon: "UserCog", roles: ["ADMIN"] },
      { key: "nav.auditLogs", href: "/audit-logs", icon: "ShieldCheck", roles: ["ADMIN"] },
    ],
  },
];
