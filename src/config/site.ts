export const siteConfig = {
  slug: "hrms",
  name: {
    lo: "ລະບົບຄຸ້ມຄອງພະນັກງານ HRMS",
    th: "ระบบบริหารจัดการพนักงาน HRMS",
    en: "HRMS Enterprise",
    zh: "人力资源管理系统 HRMS",
  },
  title: {
    lo: "ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ (HRMS)",
    th: "ระบบจัดการและบริหารพนักงาน (HRMS)",
    en: "Human Resource Management System (HRMS)",
    zh: "人力资源与考勤管理系统 (HRMS)",
  },
  laoHeader: {
    republic: "ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ",
    motto: "ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ",
  },
  defaultLocale: "lo" as const,
  locales: ["lo", "th", "en", "zh"] as const,
  brandColor: "#1E3A8A",
  accentColor: "#D97706",
};

export type Locale = (typeof siteConfig.locales)[number];
