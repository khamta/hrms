import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding HRMS Multi-Organization database...");

  // 1. Organizations (Multi-Organization Ready)
  const orgMain = await prisma.organization.upsert({
    where: { code: "ORG-001" },
    update: {},
    create: {
      code: "ORG-001",
      nameLo: "ບໍລິສັດ ເອັສອາເອັມເອັສ ໂຊລູຊັນ ຈຳກັດ",
      nameEn: "HRMS Solutions Co., Ltd.",
      businessType: "ບໍລິການດ້ານເຕັກໂນໂລຊີ ແລະ ທຸລະກິດທົ່ວໄປ",
      addressLo: "ຖະໜົນລ້ານຊ້າງ, ເມືອງຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ",
      phone: "021 250 888",
      email: "hr@hrms.la",
      taxId: "LA-TAX-0019283",
      currency: "LAK",
      currencySymbol: "ກີບ",
      officeLat: 17.9757,
      officeLng: 102.6331,
      geofenceRadiusM: 500,
      isDefault: true,
      isActive: true,
    },
  });

  const orgBranch = await prisma.organization.upsert({
    where: { code: "ORG-002" },
    update: {},
    create: {
      code: "ORG-002",
      nameLo: "ສາຂາ ແຂວງຄຳມ່ວນ (HRMS Branch)",
      nameEn: "HRMS Khammouane Branch",
      businessType: "ສາຂາພາກກາງ",
      addressLo: "ເມືອງທ່າແຂກ, ແຂວງຄຳມ່ວນ",
      phone: "051 212 456",
      email: "khammouane@hrms.la",
      taxId: "LA-TAX-0019284",
      currency: "LAK",
      currencySymbol: "ກີບ",
      officeLat: 17.4088,
      officeLng: 104.8264,
      geofenceRadiusM: 500,
      isDefault: false,
      isActive: true,
    },
  });

  // 1.5 Default Admin-Configured Scan Zones (Geofence Areas)
  await prisma.scanZone.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "ZONE-HQ" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "ZONE-HQ",
      name: "ສຳນັກງານໃຫຍ່ ນະຄອນຫຼວງວຽງຈັນ",
      description: "ພື້ນທີ່ສະແກນຫຼັກໜ້າຫ້ອງການ ຖະໜົນລ້ານຊ້າງ",
      latitude: 17.9757,
      longitude: 102.6331,
      radiusM: 500,
      isActive: true,
    },
  });

  await prisma.scanZone.upsert({
    where: { organizationId_code: { organizationId: orgBranch.id, code: "ZONE-KM" } },
    update: {},
    create: {
      organizationId: orgBranch.id,
      code: "ZONE-KM",
      name: "ສຳນັກງານສາຂາ ແຂວງຄຳມ່ວນ",
      description: "ພື້ນທີ່ສະແກນສາຂາ ເມືອງທ່າແຂກ",
      latitude: 17.4088,
      longitude: 104.8264,
      radiusM: 500,
      isActive: true,
    },
  });

  // 2. Departments
  const deptHR = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "DEP-HR" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "DEP-HR",
      name: "ພະແນກບຸກຄະລາກອນ ແລະ ບໍລິຫານ (HR & Admin)",
      description: "ຄຸ້ມຄອງພະນັກງານ, ສະຫວັດດີການ, ວັນພັກ ແລະ ເງິນເດືອນ",
    },
  });

  const deptIT = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "DEP-IT" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "DEP-IT",
      name: "ພະແນກເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານ (IT)",
      description: "ພັດທະນາລະບົບ ແລະ ດູແລໂຄງສ້າງພື້ນຖານໄອທີ",
    },
  });

  const deptFin = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "DEP-FIN" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "DEP-FIN",
      name: "ພະແນກການເງິນ ແລະ ບັນຊີ (Finance)",
      description: "ຄຸ້ມຄອງງົບປະມານ, ບັນຊີ ແລະ ການເບີກຈ່າຍ",
    },
  });

  const deptOps = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "DEP-OPS" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "DEP-OPS",
      name: "ພະແນກປະຕິບັດການ ແລະ ບໍລິການ (Operations)",
      description: "ປະຕິບັດງານປະຈຳວັນ ແລະ ບໍລິການລູກຄ້າ",
    },
  });

  // 3. Positions
  const posHrMgr = await prisma.position.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "POS-HRM" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "POS-HRM",
      name: "ຜູ້ຈັດການຝ່າຍບຸກຄະລາກອນ",
      departmentId: deptHR.id,
      level: "M2",
      minSalary: 7000000,
      maxSalary: 12000000,
    },
  });

  const posItLead = await prisma.position.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "POS-ITL" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "POS-ITL",
      name: "ຫົວໜ້າພະແນກໄອທີ",
      departmentId: deptIT.id,
      level: "M1",
      minSalary: 6500000,
      maxSalary: 11000000,
    },
  });

  const posDev = await prisma.position.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "POS-DEV" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "POS-DEV",
      name: "ວິຊາການພັດທະນາລະບົບ",
      departmentId: deptIT.id,
      level: "S2",
      minSalary: 4500000,
      maxSalary: 8500000,
    },
  });

  const posAcc = await prisma.position.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "POS-ACC" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "POS-ACC",
      name: "ພະນັກງານບັນຊີ-ການເງິນ",
      departmentId: deptFin.id,
      level: "S2",
      minSalary: 4000000,
      maxSalary: 7000000,
    },
  });

  const posOps = await prisma.position.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "POS-OPS" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "POS-OPS",
      name: "ພະນັກງານປະຕິບັດການ",
      departmentId: deptOps.id,
      level: "S1",
      minSalary: 3200000,
      maxSalary: 5500000,
    },
  });

  // 4. Work Shifts
  const shiftOffice = await prisma.workShift.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "SHF-OFFICE" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "SHF-OFFICE",
      name: "ກະຫ້ອງການປົກກະຕິ (08:00 - 17:00)",
      startTime: "08:00",
      endTime: "17:00",
      breakMinutes: 60,
      lateGraceMinutes: 15,
      earlyLeaveMinutes: 15,
      otMultiplier: 1.5,
      workDays: "1,2,3,4,5",
      officeLat: 17.9757,
      officeLng: 102.6331,
      geofenceRadiusM: 500,
    },
  });

  const shiftMorning = await prisma.workShift.upsert({
    where: { organizationId_code: { organizationId: orgMain.id, code: "SHF-EARLY" } },
    update: {},
    create: {
      organizationId: orgMain.id,
      code: "SHF-EARLY",
      name: "ກະເຊົ້າປະຕິບັດການ (07:30 - 16:30)",
      startTime: "07:30",
      endTime: "16:30",
      breakMinutes: 60,
      lateGraceMinutes: 10,
      earlyLeaveMinutes: 10,
      otMultiplier: 1.5,
      workDays: "1,2,3,4,5,6",
      officeLat: 17.9757,
      officeLng: 102.6331,
      geofenceRadiusM: 500,
    },
  });

  // 5. Users (3 Roles: ADMIN, MANAGER, EMPLOYEE)
  const adminPassword = await bcrypt.hash("admin123", 10);
  const managerPassword = await bcrypt.hash("manager123", 10);
  const empPassword = await bcrypt.hash("emp123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@hrms.la" },
    update: {},
    create: {
      organizationId: orgMain.id,
      name: "ນາງ ວັນນິດາ ອ່ອນນະວົງ (HR Admin)",
      email: "admin@hrms.la",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const managerUser = await prisma.user.upsert({
    where: { email: "manager@hrms.la" },
    update: {},
    create: {
      organizationId: orgMain.id,
      name: "ທ້າວ ສຸກມີໄຊ ໄຊຍະຈັກ (Manager)",
      email: "manager@hrms.la",
      password: managerPassword,
      role: "MANAGER",
    },
  });

  const empUser = await prisma.user.upsert({
    where: { email: "employee@hrms.la" },
    update: {},
    create: {
      organizationId: orgMain.id,
      name: "ທ້າວ ຄຳພອນ ວົງສະຫວັນ",
      email: "employee@hrms.la",
      password: empPassword,
      role: "EMPLOYEE",
    },
  });

  // 6. Employees (with QR Tokens, Kiosk PINs & Contracts)
  const empData = [
    {
      code: "EMP-001",
      qrToken: "HRMS-QR-EMP001",
      kioskPin: "1111",
      firstName: "ວັນນິດາ",
      lastName: "ອ່ອນນະວົງ",
      gender: "FEMALE" as const,
      phone: "020 5511 0001",
      email: "admin@hrms.la",
      address: "ບ້ານໂພນໄຊ, ເມືອງໄຊເສດຖາ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptHR.id,
      positionId: posHrMgr.id,
      shiftId: shiftOffice.id,
      userId: adminUser.id,
      hireDate: new Date("2022-01-10"),
      contractType: "PERMANENT" as const,
      contractStartDate: new Date("2022-01-10"),
      baseSalary: 9500000,
      bankName: "BCEL",
      bankAccount: "010-12-00-0192837-001",
    },
    {
      code: "EMP-002",
      qrToken: "HRMS-QR-EMP002",
      kioskPin: "2222",
      firstName: "ສຸກມີໄຊ",
      lastName: "ໄຊຍະຈັກ",
      gender: "MALE" as const,
      phone: "020 5511 0002",
      email: "manager@hrms.la",
      address: "ບ້ານໜອງບອນ, ເມືອງໄຊເສດຖາ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptIT.id,
      positionId: posItLead.id,
      shiftId: shiftOffice.id,
      userId: managerUser.id,
      hireDate: new Date("2022-06-01"),
      contractType: "PERMANENT" as const,
      contractStartDate: new Date("2022-06-01"),
      baseSalary: 8800000,
      bankName: "BCEL",
      bankAccount: "010-12-00-0192838-001",
    },
    {
      code: "EMP-003",
      qrToken: "HRMS-QR-EMP003",
      kioskPin: "3333",
      firstName: "ຄຳພອນ",
      lastName: "ວົງສະຫວັນ",
      gender: "MALE" as const,
      phone: "020 5511 0003",
      email: "employee@hrms.la",
      address: "ບ້ານດົງໂດກ, ເມືອງໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptIT.id,
      positionId: posDev.id,
      shiftId: shiftOffice.id,
      userId: empUser.id,
      hireDate: new Date("2023-03-15"),
      contractType: "PERMANENT" as const,
      contractStartDate: new Date("2023-03-15"),
      baseSalary: 6500000,
      bankName: "BCEL",
      bankAccount: "010-12-00-0192839-001",
    },
    {
      code: "EMP-004",
      qrToken: "HRMS-QR-EMP004",
      kioskPin: "4444",
      firstName: "ມະນີວັນ",
      lastName: "ສີສຸວັນ",
      gender: "FEMALE" as const,
      phone: "020 5511 0004",
      email: "manivanh@hrms.la",
      address: "ບ້ານສີຫອມ, ເມືອງຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptFin.id,
      positionId: posAcc.id,
      shiftId: shiftOffice.id,
      userId: null,
      hireDate: new Date("2023-08-01"),
      contractType: "FIXED_TERM" as const,
      contractStartDate: new Date("2025-08-01"),
      contractEndDate: new Date("2026-07-31"),
      baseSalary: 5800000,
      bankName: "LDB",
      bankAccount: "030-20-00-883712",
    },
    {
      code: "EMP-005",
      qrToken: "HRMS-QR-EMP005",
      kioskPin: "5555",
      firstName: "ວິໄລພອນ",
      lastName: "ແກ້ວມະນີ",
      gender: "FEMALE" as const,
      phone: "020 5511 0005",
      email: "vilaiphone@hrms.la",
      address: "ບ້ານວັດໄຕ, ເມືອງສີໂຄດຕະບອງ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptOps.id,
      positionId: posOps.id,
      shiftId: shiftMorning.id,
      userId: null,
      hireDate: new Date("2024-02-01"),
      contractType: "FIXED_TERM" as const,
      contractStartDate: new Date("2025-02-01"),
      contractEndDate: new Date("2026-02-01"),
      baseSalary: 4500000,
      bankName: "BCEL",
      bankAccount: "010-12-00-0991122-001",
    },
    {
      code: "EMP-006",
      qrToken: "HRMS-QR-EMP006",
      kioskPin: "6666",
      firstName: "ສຸກສັນ",
      lastName: "ທຳມະວົງ",
      gender: "MALE" as const,
      phone: "020 5511 0006",
      email: "souksan@hrms.la",
      address: "ບ້ານໂພນຕ້ອງ, ເມືອງຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ",
      departmentId: deptOps.id,
      positionId: posOps.id,
      shiftId: shiftMorning.id,
      userId: null,
      hireDate: new Date("2025-11-01"),
      contractType: "PROBATION" as const,
      contractStartDate: new Date("2025-11-01"),
      contractEndDate: new Date("2026-01-31"),
      baseSalary: 3800000,
      bankName: "JDB",
      bankAccount: "220-01-00-554433",
    },
  ];

  const employees = [];
  for (const e of empData) {
    const rec = await prisma.employee.upsert({
      where: { organizationId_code: { organizationId: orgMain.id, code: e.code } },
      update: {},
      create: { organizationId: orgMain.id, ...e },
    });
    employees.push(rec);
  }

  // 7. Customizable Leave Types (User-Defined)
  const leaveTypesData = [
    { code: "LV-ANNUAL", name: "ລາພັກປະຈຳປີ (Annual Leave)", defaultDaysPerYear: 15, isPaid: true, allowCarryOver: true, maxCarryOverDays: 5, requireDocument: false, applicableGender: "ALL", minAdvanceDays: 3 },
    { code: "LV-SICK", name: "ລາປ່ວຍ (Sick Leave)", defaultDaysPerYear: 30, isPaid: true, allowCarryOver: false, maxCarryOverDays: 0, requireDocument: true, applicableGender: "ALL", minAdvanceDays: 0 },
    { code: "LV-PERSONAL", name: "ລາກິດສ່ວນຕົວ (Personal Leave)", defaultDaysPerYear: 5, isPaid: true, allowCarryOver: false, maxCarryOverDays: 0, requireDocument: false, applicableGender: "ALL", minAdvanceDays: 1 },
    { code: "LV-MATERNITY", name: "ລາຄອດລູກ (Maternity Leave)", defaultDaysPerYear: 105, isPaid: true, allowCarryOver: false, maxCarryOverDays: 0, requireDocument: true, applicableGender: "FEMALE", minAdvanceDays: 14 },
    { code: "LV-UNPAID", name: "ລາພັກບໍ່ຮັບເງິນເດືອນ (Unpaid Leave)", defaultDaysPerYear: 15, isPaid: false, allowCarryOver: false, maxCarryOverDays: 0, requireDocument: false, applicableGender: "ALL", minAdvanceDays: 2 },
  ];

  const leaveTypes = [];
  for (const lt of leaveTypesData) {
    const rec = await prisma.leaveType.upsert({
      where: { organizationId_code: { organizationId: orgMain.id, code: lt.code } },
      update: {},
      create: { organizationId: orgMain.id, ...lt },
    });
    leaveTypes.push(rec);
  }

  // 8. Public Holidays (2026)
  const year = 2026;
  const holidaysData = [
    { code: "HOL-NY", name: "ວັນຂຶ້ນປີໃໝ່ສາກົນ (New Year's Day)", holidayDate: new Date("2026-01-01") },
    { code: "HOL-WOM", name: "ວັນແມ່ຍິງສາກົນ (International Women's Day)", holidayDate: new Date("2026-03-08") },
    { code: "HOL-LAONY1", name: "ບຸນປີໃໝ່ລາວ ວັນທີ 1 (Lao New Year)", holidayDate: new Date("2026-04-14") },
    { code: "HOL-LAONY2", name: "ບຸນປີໃໝ່ລາວ ວັນທີ 2 (Lao New Year)", holidayDate: new Date("2026-04-15") },
    { code: "HOL-LAONY3", name: "ບຸນປີໃໝ່ລາວ ວັນທີ 3 (Lao New Year)", holidayDate: new Date("2026-04-16") },
    { code: "HOL-LAB", name: "ວັນກຳມະກອນສາກົນ (Labor Day)", holidayDate: new Date("2026-05-01") },
    { code: "HOL-NAT", name: "ວັນຊາດ ສປປ ລາວ (Lao National Day)", holidayDate: new Date("2026-12-02") },
  ];
  for (const h of holidaysData) {
    await prisma.holiday.upsert({
      where: { organizationId_code: { organizationId: orgMain.id, code: h.code } },
      update: {},
      create: { organizationId: orgMain.id, year, ...h },
    });
  }

  // 9. Customizable Welfare Types (User-Defined)
  const welfareTypesData = [
    { code: "WF-MEAL", name: "ຄ່າອາຫານ ແລະ ເດີນທາງ", category: "ALLOWANCE" as const, calcMode: "FIXED_MONTHLY" as const, defaultAmount: 600000, maxAnnualLimit: 7200000, includeInPayroll: true, isDeduction: false, requireReceipt: false },
    { code: "WF-SSO", name: "ປະກັນສັງຄົມພະນັກງານ (5.5%)", category: "SSO" as const, calcMode: "PERCENT_SALARY" as const, defaultAmount: 5.5, maxAnnualLimit: 0, includeInPayroll: true, isDeduction: true, requireReceipt: false },
    { code: "WF-MED", name: "ສະຫວັດດີການຄ່າປິ່ນປົວພະຍາບານ", category: "MEDICAL" as const, calcMode: "CLAIM_BASED" as const, defaultAmount: 0, maxAnnualLimit: 3000000, includeInPayroll: true, isDeduction: false, requireReceipt: true },
    { code: "WF-BONUS", name: "ໂບນັດຜົນງານ / ຄ່າດຸໝັ່ນ", category: "BONUS" as const, calcMode: "FIXED_MONTHLY" as const, defaultAmount: 400000, maxAnnualLimit: 0, includeInPayroll: true, isDeduction: false, requireReceipt: false },
    { code: "WF-FUND", name: "ກອງທຶນສະຫວັດດີການ / ຊ່ວຍເຫຼືອພິເສດ", category: "LOAN_FUND" as const, calcMode: "CLAIM_BASED" as const, defaultAmount: 0, maxAnnualLimit: 5000000, includeInPayroll: false, isDeduction: false, requireReceipt: true },
  ];

  const welfareTypes = [];
  for (const wf of welfareTypesData) {
    const rec = await prisma.welfareType.upsert({
      where: { organizationId_code: { organizationId: orgMain.id, code: wf.code } },
      update: {},
      create: { organizationId: orgMain.id, ...wf },
    });
    welfareTypes.push(rec);
  }

  // Assign recurring welfare benefits to all employees (Meal + SSO + Attendance Bonus)
  for (const emp of employees) {
    for (const wf of welfareTypes.filter((w) => w.calcMode !== "CLAIM_BASED")) {
      await prisma.employeeWelfare.upsert({
        where: { employeeId_welfareTypeId: { employeeId: emp.id, welfareTypeId: wf.id } },
        update: {},
        create: { employeeId: emp.id, welfareTypeId: wf.id, isActive: true },
      });
    }
    // Initialize leave balances for 2026
    for (const lt of leaveTypes) {
      if (lt.applicableGender === "FEMALE" && emp.gender !== "FEMALE") continue;
      await prisma.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_year: { employeeId: emp.id, leaveTypeId: lt.id, year } },
        update: {},
        create: {
          employeeId: emp.id,
          leaveTypeId: lt.id,
          year,
          entitledDays: lt.defaultDaysPerYear,
          carriedOverDays: lt.allowCarryOver ? 2 : 0,
          usedDays: lt.code === "LV-ANNUAL" && emp.code === "EMP-003" ? 2 : 0,
        },
      });
    }
  }

  // 10. KPI & Training Catalog
  const kpiCatalogData = [
    { code: "KPI-QUAL", name: "ຄຸນນະພາບ ແລະ ຄວາມຖືກຕ້ອງຂອງວຽກງານ", catalogType: "KPI" as const, weightPercent: 35, maxScore: 100 },
    { code: "KPI-TIME", name: "ລະບຽບວິໄນ ແລະ ຄວາມຕົງຕໍ່ເວລາ", catalogType: "KPI" as const, weightPercent: 25, maxScore: 100 },
    { code: "KPI-TEAM", name: "ການເຮັດວຽກເປັນທີມ ແລະ ການສື່ສານ", catalogType: "KPI" as const, weightPercent: 20, maxScore: 100 },
    { code: "KPI-INNOV", name: "ຄວາມຄິດສ້າງສັນ ແລະ ການພັດທະນາຕົນເອງ", catalogType: "KPI" as const, weightPercent: 20, maxScore: 100 },
    { code: "TRN-LEAD", name: "ຫຼັກສູດພາວະຜູ້ນຳ ແລະ ການບໍລິຫານທີມ", catalogType: "TRAINING" as const, weightPercent: 0, maxScore: 100, durationHours: 16 },
    { code: "TRN-DATA", name: "ການນຳໃຊ້ເຕັກໂນໂລຊີ ແລະ ຂໍ້ມູນເພື່ອວຽກງານ", catalogType: "TRAINING" as const, weightPercent: 0, maxScore: 100, durationHours: 12 },
  ];
  const catalogs = [];
  for (const c of kpiCatalogData) {
    const rec = await prisma.kpiTrainingCatalog.upsert({
      where: { organizationId_code: { organizationId: orgMain.id, code: c.code } },
      update: {},
      create: { organizationId: orgMain.id, ...c },
    });
    catalogs.push(rec);
  }

  // 11. Sample Attendance Logs (Recent 3 workdays)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let offset = 2; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    for (let i = 0; i < employees.length; i++) {
      const emp = employees[i];
      const isLate = i === 2 && offset === 1;
      const checkIn = new Date(d);
      checkIn.setHours(8, isLate ? 25 : 2 + i, 0, 0);
      const checkOut = offset === 0 && i >= 4 ? null : new Date(d);
      if (checkOut) checkOut.setHours(17, 5 + i, 0, 0);

      await prisma.attendanceRecord.upsert({
        where: { employeeId_workDate: { employeeId: emp.id, workDate: d } },
        update: {},
        create: {
          organizationId: orgMain.id,
          employeeId: emp.id,
          shiftId: emp.shiftId,
          workDate: d,
          checkInAt: checkIn,
          checkOutAt: checkOut,
          checkInMethod: i % 3 === 0 ? "QR_BARCODE" : i % 3 === 1 ? "GPS_PHOTO" : "KIOSK_PIN",
          checkOutMethod: checkOut ? "QR_BARCODE" : null,
          checkInLat: 17.9758,
          checkInLng: 102.6332,
          checkInDistanceM: 18,
          status: isLate ? "LATE" : "ON_TIME",
          lateMinutes: isLate ? 25 : 0,
          workedHours: checkOut ? (isLate ? 7.58 : 8.0) : 0,
        },
      });
    }
  }

  // 12. Sample Leave Requests, OT Requests, Welfare Claims
  await prisma.leaveRequest.upsert({
    where: { requestNo: "LV-2026-0001" },
    update: {},
    create: {
      organizationId: orgMain.id,
      requestNo: "LV-2026-0001",
      employeeId: employees[2].id,
      leaveTypeId: leaveTypes[0].id,
      startDate: new Date("2026-12-21"),
      endDate: new Date("2026-12-22"),
      totalDays: 2,
      reason: "ພັກຜ່ອນປະຈຳປີກັບຄອບຄົວ",
      status: "APPROVED",
      approvedById: adminUser.id,
      approvedAt: new Date(),
    },
  });

  await prisma.leaveRequest.upsert({
    where: { requestNo: "LV-2026-0002" },
    update: {},
    create: {
      organizationId: orgMain.id,
      requestNo: "LV-2026-0002",
      employeeId: employees[3].id,
      leaveTypeId: leaveTypes[1].id,
      startDate: new Date("2026-12-16"),
      endDate: new Date("2026-12-16"),
      totalDays: 1,
      reason: "ໄປກວດສຸຂະພາບທີ່ໂຮງໝໍ",
      documentRef: "MED-CERT-2026-88",
      status: "PENDING",
    },
  });

  await prisma.overtimeRequest.upsert({
    where: { requestNo: "OT-2026-0001" },
    update: {},
    create: {
      organizationId: orgMain.id,
      requestNo: "OT-2026-0001",
      employeeId: employees[2].id,
      otDate: new Date("2026-12-10"),
      startTime: "17:30",
      endTime: "20:30",
      hours: 3,
      otType: "NORMAL_DAY",
      multiplier: 1.5,
      reason: "ອັບເດດລະບົບ Server ແລະ ສຳຮອງຂໍ້ມູນປະຈຳເດືອນ",
      status: "APPROVED",
      approvedById: managerUser.id,
      approvedAt: new Date(),
    },
  });

  await prisma.welfareClaim.upsert({
    where: { claimNo: "WFC-2026-0001" },
    update: {},
    create: {
      organizationId: orgMain.id,
      claimNo: "WFC-2026-0001",
      employeeId: employees[2].id,
      welfareTypeId: welfareTypes[2].id,
      claimDate: new Date("2026-12-05"),
      amount: 450000,
      description: "ເບີກຄ່າຢາ ແລະ ກວດສຸຂະພາບທົ່ວໄປ",
      receiptRef: "INV-HOSP-5521",
      status: "APPROVED",
      approvedById: adminUser.id,
      approvedAt: new Date(),
    },
  });

  // 13. Sample KPI Evaluation & Training Record
  const kpiItems = catalogs.filter((c) => c.catalogType === "KPI");
  const existingEval = await prisma.performanceEvaluation.findUnique({ where: { evalNo: "KPI-2026-0001" } });
  if (!existingEval && kpiItems.length >= 4) {
    await prisma.performanceEvaluation.create({
      data: {
        organizationId: orgMain.id,
        evalNo: "KPI-2026-0001",
        employeeId: employees[2].id,
        periodLabel: "2026-Q4",
        evaluatorName: "ທ້າວ ສຸກມີໄຊ ໄຊຍະຈັກ",
        totalScore: 88.5,
        grade: "A",
        strengths: "ເຮັດວຽກວ່ອງໄວ, ແກ້ໄຂບັນຫາທາງເຕັກນິກໄດ້ດີ",
        improvements: "ເພີ່ມການບັນທຶກເອກະສານລະບົບໃຫ້ລະອຽດຂຶ້ນ",
        items: {
          create: [
            { catalogId: kpiItems[0].id, weightPercent: 35, maxScore: 100, score: 90 },
            { catalogId: kpiItems[1].id, weightPercent: 25, maxScore: 100, score: 86 },
            { catalogId: kpiItems[2].id, weightPercent: 20, maxScore: 100, score: 88 },
            { catalogId: kpiItems[3].id, weightPercent: 20, maxScore: 100, score: 90 },
          ],
        },
      },
    });
  }

  const trnCatalog = catalogs.find((c) => c.catalogType === "TRAINING");
  if (trnCatalog) {
    const existingTrn = await prisma.trainingRecord.findFirst({ where: { employeeId: employees[2].id, catalogId: trnCatalog.id } });
    if (!existingTrn) {
      await prisma.trainingRecord.create({
        data: {
          organizationId: orgMain.id,
          employeeId: employees[2].id,
          catalogId: trnCatalog.id,
          trainingDate: new Date("2026-10-15"),
          completionDate: new Date("2026-10-16"),
          provider: "ສະຖາບັນພັດທະນາບຸກຄະລາກອນ",
          status: "COMPLETED",
          score: 92,
          certificateNo: "CERT-2026-109",
          cost: 1200000,
        },
      });
    }
  }

  // 13.5 Sample Completed Payroll Run (for Payroll Report & Printable Payslip)
  const existingPayroll = await prisma.payrollRun.findUnique({
    where: { runNo: "PAY-202612-ORG-001" },
  });
  if (!existingPayroll) {
    const itemsData = employees.map((emp, idx) => {
      const baseSalary = Number(emp.baseSalary);
      const otHours = idx === 2 ? 3 : 0;
      const otAmount = idx === 2 ? Math.round((baseSalary / 176) * 3 * 1.5) : 0;
      const welfareAllowance = 600000;
      const welfareClaims = idx === 2 ? 450000 : 0;
      const bonusAmount = 400000;
      const lateMinutes = idx === 2 ? 25 : 0;
      const lateDeduction = Math.round((baseSalary / (22 * 8 * 60)) * lateMinutes);
      const ssoDeduction = Math.round(baseSalary * 0.055);
      const grossSalary = baseSalary + otAmount + welfareAllowance + welfareClaims + bonusAmount;
      const taxDeduction = Math.round(Math.max(0, (grossSalary - ssoDeduction - 1300000) * 0.07));
      const totalDeductions = lateDeduction + ssoDeduction + taxDeduction;
      const netSalary = grossSalary - totalDeductions;
      return {
        employeeId: emp.id,
        baseSalary,
        workedDays: 22,
        lateMinutes,
        absentDays: 0,
        otHours,
        otAmount,
        welfareAllowance,
        welfareClaims,
        bonusAmount,
        lateDeduction,
        unpaidLeaveDeduction: 0,
        ssoDeduction,
        taxDeduction,
        otherDeduction: 0,
        grossSalary,
        totalDeductions,
        netSalary,
      };
    });

    const totalGross = itemsData.reduce((s, i) => s + i.grossSalary, 0);
    const totalDeductions = itemsData.reduce((s, i) => s + i.totalDeductions, 0);
    const totalNet = itemsData.reduce((s, i) => s + i.netSalary, 0);

    await prisma.payrollRun.create({
      data: {
        organizationId: orgMain.id,
        runNo: "PAY-202612-ORG-001",
        year: 2026,
        month: 12,
        periodStart: new Date("2026-12-01"),
        periodEnd: new Date("2026-12-31"),
        status: "PAID",
        totalGross,
        totalDeductions,
        totalNet,
        employeeCount: itemsData.length,
        note: "ງວດເງິນເດືອນປະຈຳເດືອນ 12/2026",
        approvedById: adminUser.id,
        approvedAt: new Date(),
        paidAt: new Date(),
        items: { create: itemsData },
      },
    });
  }

  // 14. Audit Log entry
  await prisma.auditLog.create({
    data: {
      organizationId: orgMain.id,
      userId: adminUser.id,
      action: "SEED",
      entity: "System",
      details: { message: "HRMS multi-organization initial seed completed" },
    },
  });

  console.log("HRMS seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
