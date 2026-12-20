import type { DocBlock } from "../types";

interface ScreenSpec {
  no: string;
  title: string;
  route: string;
  roles: string;
  overview: string;
  steps: string[];
  file: string;
  caption: string;
  maxH?: number;
}

const UI_SCREENS: ScreenSpec[] = [
  {
    no: "4.1.1",
    title: "ໜ້າເຂົ້າສູ່ລະບົບ (Login)",
    route: "/login",
    roles: "ທຸກສິດ (ADMIN / MANAGER / EMPLOYEE)",
    overview: "ໜ້າຈໍຢືນຢັນຕົວຕົນດ້ວຍອີເມວ ແລະ ລະຫັດຜ່ານ ພ້ອມປຸ່ມທາງລັດເປີດໜ້າຈໍ Kiosk ໜ້າຫ້ອງການ.",
    steps: ["ປ້ອນອີເມວ ແລະ ລະຫັດຜ່ານ ຫຼື ເລືອກບັນຊີທົດລອງ (HR Admin / Manager / Employee).", "ກົດປຸ່ມ 'ເຂົ້າສູ່ລະບົບ' ເພື່ອເຂົ້າສູ່ Dashboard ຕາມສິດ RBAC."],
    file: "fig-4-1-login.png",
    caption: "ຮູບທີ 4.1 ໜ້າຈໍເຂົ້າສູ່ລະບົບ (Login)",
  },
  {
    no: "4.1.2",
    title: "ໜ້າຫຼັກພາບລວມ (HRMS Dashboard)",
    route: "/",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ສະແດງກາດ KPI 4 ໃບແບບ Real-time (ພະນັກງານ Active, ສະແກນເຂົ້າວຽກມື້ນີ້, ຄຳຂໍລໍຖ້າອະນຸມັດ, ຍອດ Payroll ຫຼ້າສຸດ), ຕາຕະລາງສະແກນຫຼ້າສຸດ, ແຈ້ງເຕືອນສັນຍາໃກ້ໝົດ ແລະ ຕົວສະຫຼັບອົງກອນ + 4 ພາສາ.",
    steps: ["ກວດສອບພາບລວມ ແລະ ສະຫຼັບອົງກອນໄດ້ທັນທີຈາກແຖບ Header ດ້ານເທິງ.", "ກົດປຸ່ມທາງລັດ 'ສະແກນເຂົ້າ-ອອກວຽກ' ຫຼື 'ຂໍລາພັກ' ເພື່ອດຳເນີນງານ."],
    file: "fig-4-2-dashboard.png",
    caption: "ຮູບທີ 4.2 ໜ້າຈໍຫຼັກ HRMS Dashboard",
  },
  {
    no: "4.1.3",
    title: "ຕັ້ງຄ່າອົງກອນ / ສາຂາ (Multi-Organization)",
    route: "/organizations",
    roles: "ADMIN",
    overview: "ເພີ່ມ-ແກ້ໄຂຫຼາຍອົງກອນ/ສາຂາ ລວມທັງຊື່ລາວ/ອັງກິດ, ທີ່ຢູ່, ເບີໂທ, ສະກຸນເງິນ ແລະ ພິກັດ GPS Geofence.",
    steps: ["ກົດ 'ເພີ່ມໃໝ່' ເພື່ອສ້າງອົງກອນ ຫຼື ສາຂາໃໝ່.", "ກຳນົດພິກັດ Latitude/Longitude ແລະ ລັດສະໝີ Geofence ແລ້ວກົດບັນທຶກ."],
    file: "fig-4-3-organizations.png",
    caption: "ຮູບທີ 4.3 ໜ້າຈໍຕັ້ງຄ່າອົງກອນ / ສາຂາ (Multi-Organization)",
  },
  {
    no: "4.1.4",
    title: "ຈັດການພະແນກ, ຕຳແໜ່ງ & ກະເຮັດວຽກ",
    route: "/work-shifts",
    roles: "ADMIN / MANAGER",
    overview: "ກຳນົດໂຄງສ້າງພະແນກ (/departments), ຕຳແໜ່ງ (/positions) ແລະ ກະເຮັດວຽກ (/work-shifts) ພ້ອມເວລາຜ່ອນຜັນມາຊ້າ, ອັດຕາ OT ແລະ ວັນເຮັດວຽກ.",
    steps: ["ກົດ 'ເພີ່ມໃໝ່' ກຳນົດເວລາເຂົ້າ-ອອກ (ເຊັ່ນ 08:00–17:00) ແລະ ຜ່ອນຜັນມາຊ້າ (15 ນາທີ).", "ກຳນົດວັນເຮັດວຽກ (1,2,3,4,5) ເພື່ອໃຊ້ຄິດໄລ່ການລາພັກອັດຕະໂນມັດ."],
    file: "fig-4-4-work-shifts.png",
    caption: "ຮູບທີ 4.4 ໜ້າຈໍຈັດການກະເຮັດວຽກ & Geofence",
  },
  {
    no: "4.1.5",
    title: "ຈັດການຂໍ້ມູນພະນັກງານ, QR/PIN & ສັນຍາຈ້າງ",
    route: "/employees",
    roles: "ADMIN / MANAGER",
    overview: "ທະບຽນພະນັກງານຄົບຖ້ວນ ພ້ອມສ້າງ QR Token, ລະຫັດ PIN Kiosk, ສັນຍາຈ້າງ, ເງິນເດືອນພື້ນຖານ ແລະ ສ້າງໂຄຕ້າວັນພັກປະຈຳປີອັດຕະໂນມັດ.",
    steps: ["ກົດ 'ເພີ່ມໃໝ່' ປ້ອນຂໍ້ມູນສ່ວນຕົວ, ພະແນກ, ຕຳແໜ່ງ, ກະ, ສັນຍາຈ້າງ ແລະ ເງິນເດືອນ.", "ກົດ 'ພິມບັດ QR Code ພະນັກງານ' ເພື່ອພິມບັດພະນັກງານ."],
    file: "fig-4-5-employees.png",
    caption: "ຮູບທີ 4.5 ໜ້າຈໍຈັດການຂໍ້ມູນພະນັກງານ & ສັນຍາຈ້າງ",
  },
  {
    no: "4.1.6",
    title: "ກຳນົດປະເພດການລາພັກ & ໂຄຕ້າ (ຜູ້ໃຊ້ກຳນົດເອງ)",
    route: "/leave-types",
    roles: "ADMIN",
    overview: "ອະນຸຍາດໃຫ້ HR ກຳນົດປະເພດການລາພັກເອງໄດ້ຢ່າງອິດສະຫຼະ ພ້ອມໂຄຕ້າ/ປີ, ການສະສົມຂ້າມປີ, ຮັບ/ບໍ່ຮັບເງິນເດືອນ ແລະ ເງື່ອນໄຂເອກະສານ.",
    steps: ["ກົດ 'ເພີ່ມໃໝ່' ເພື່ອສ້າງປະເພດລາພັກໃໝ່ (ເຊັ່ນ: ລາແຕ່ງດອງ, ລາບວດ).", "ລະບົບຈະສ້າງໂຄຕ້າໃຫ້ພະນັກງານ Active ທຸກຄົນອັດຕະໂນມັດ."],
    file: "fig-4-6-leave-types.png",
    caption: "ຮູບທີ 4.6 ໜ້າຈໍກຳນົດປະເພດການລາພັກ (User-Customizable)",
  },
  {
    no: "4.1.7",
    title: "ກຳນົດປະເພດສະຫວັດດີການ (ຜູ້ໃຊ້ກຳນົດເອງ)",
    route: "/welfare-types",
    roles: "ADMIN",
    overview: "ກຳນົດສະຫວັດດີການທັງແບບຈ່າຍປະຈຳເດືອນ, % ຂອງເງິນເດືອນ, ຕໍ່ວັນເຮັດວຽກ ແລະ ແບບຍື່ນຂໍເບີກຕາມໃບບິນ ພ້ອມວົງເງິນສູງສຸດຕໍ່ປີ.",
    steps: ["ກົດ 'ເພີ່ມໃໝ່' ເລືອກໝວດໝູ່ (SSO, ຄ່າອາຫານ, ຄ່າປິ່ນປົວ, ໂບນັດ, ກອງທຶນ, Custom).", "ຕັ້ງຄ່າການລວມເຂົ້າ Payroll ຫຼື ເປັນລາຍການຫັກ ແລ້ວກົດບັນທຶກ."],
    file: "fig-4-7-welfare-types.png",
    caption: "ຮູບທີ 4.7 ໜ້າຈໍກຳນົດປະເພດສະຫວັດດີການ (User-Customizable)",
  },
  {
    no: "4.1.8",
    title: "ໜ້າສະແກນເຂົ້າ-ອອກວຽກ (QR, GPS+Photo & Kiosk PIN)",
    route: "/attendance-scan",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ຮອງຮັບການສະແກນເຂົ້າ-ອອກ 3 ໂໝດໃນໜ້າຈໍດຽວ ພ້ອມຄິດໄລ່ສະຖານະ ON_TIME/LATE/EARLY_LEAVE, ໄລຍະຫ່າງ Geofence ແລະ ຊົ່ວໂມງເຮັດວຽກທັນທີ.",
    steps: ["ເລືອກໂໝດ: (1) ສະແກນ QR/Barcode, (2) GPS + ຖ່າຍຮູບ Selfie, ຫຼື (3) ລະຫັດ PIN Kiosk.", "ກົດ 'ຢືນຢັນການສະແກນເຂົ້າ-ອອກວຽກ' ແລະ ກວດຜົນຢືນຢັນດ້ານຂວາ."],
    file: "fig-4-8-attendance-scan.png",
    caption: "ຮູບທີ 4.8 ໜ້າຈໍສະແກນເຂົ້າ-ອອກວຽກ 3 ໂໝດ",
  },
  {
    no: "4.1.9",
    title: "ໜ້າຈໍ Kiosk ໜ້າຫ້ອງການແບບເຕັມຈໍ",
    route: "/kiosk",
    roles: "ສາທາລະນະ (ໜ້າຫ້ອງການ)",
    overview: "ໜ້າຈໍ Kiosk ແຍກສະເພາະສຳລັບຕັ້ງເທິງແທັບເລັດ/ຄອມພິວເຕີໜ້າປະຕູຫ້ອງການ ສະແດງໂມງ Real-time ພ້ອມສະແກນບັດ QR ຫຼື ກົດລະຫັດ PIN.",
    steps: ["ເປີດ URL /kiosk ເທິງອຸປະກອນໜ້າຫ້ອງການ.", "ພະນັກງານຍິງບັດ QR ຫຼື ປ້ອນລະຫັດ + PIN ເພື່ອບັນທຶກເວລາເຂົ້າ/ອອກອັດຕະໂນມັດ."],
    file: "fig-4-9-kiosk.png",
    caption: "ຮູບທີ 4.9 ໜ້າຈໍ Kiosk ສະແກນເຂົ້າ-ອອກໜ້າຫ້ອງການ",
  },
  {
    no: "4.1.10",
    title: "ບັນທຶກເວລາເຮັດວຽກ & ນຳເຂົ້າ CSV ເຄື່ອງສະແກນ",
    route: "/attendance-logs",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ເບິ່ງປະຫວັດການລົງເວລາລາຍເດືອນ, ນຳເຂົ້າໄຟລ໌ CSV ຈາກເຄື່ອງສະແກນລາຍນິ້ວມື/ໃບໜ້າ ແລະ ບັນທຶກ/ແກ້ໄຂເວລາແທນໂດຍ HR ພ້ອມ AuditLog.",
    steps: ["ເລືອກເດືອນທີ່ຕ້ອງການກວດສອບ.", "ກົດ 'Import CSV ເຄື່ອງສະແກນ' ຫຼື 'HR ບັນທຶກ/ແກ້ໄຂເວລາ' ເມື່ອຕ້ອງການປັບປຸງ."],
    file: "fig-4-10-attendance-logs.png",
    caption: "ຮູບທີ 4.10 ໜ້າຈໍບັນທຶກເວລາເຮັດວຽກ & ນຳເຂົ້າ CSV",
  },
  {
    no: "4.1.11",
    title: "ການຂໍລາພັກ, ອະນຸມັດ & ໂຄຕ້າວັນພັກຄົງເຫຼືອ",
    route: "/leave-requests",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ສະແດງກາດໂຄຕ້າວັນພັກຄົງເຫຼືອ, ຍື່ນຄຳຂໍລາພັກ (ຫັກວັນພັກລັດຖະການອັດຕະໂນມັດ) ແລະ ປຸ່ມອະນຸມັດທີ່ຕັດໂຄຕ້າພາຍໃນ Transaction.",
    steps: ["ພະນັກງານກົດ 'ຍື່ນຄຳຂໍລາພັກໃໝ່' ເລືອກປະເພດ ແລະ ຊ່ວງວັນທີ.", "ຫົວໜ້າພະແນກ ຫຼື HR ກົດ 'ອະນຸມັດ' ຫຼື 'ປະຕິເສດ' ໃນຕາຕະລາງ."],
    file: "fig-4-11-leave-requests.png",
    caption: "ຮູບທີ 4.11 ໜ້າຈໍການຂໍລາພັກ & ໂຄຕ້າວັນພັກຄົງເຫຼືອ",
  },
  {
    no: "4.1.12",
    title: "ການຂໍເຮັດວຽກລ່ວງເວລາ (OT)",
    route: "/overtime-requests",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ບັນທຶກຄຳຂໍເຮັດ OT ແຍກຕາມອັດຕາຄູນ (x1.5, x2.0, x3.0) ແລະ ສົ່ງອະນຸມັດເພື່ອເຊື່ອມໂຍງເຂົ້າການຄິດໄລ່ Payroll.",
    steps: ["ກົດ 'ຂໍເຮັດ OT ໃໝ່' ລະບຸວັນທີ, ປະເພດ OT, ຈຳນວນຊົ່ວໂມງ ແລະ ເຫດຜົນ.", "ຜູ້ມີສິດກົດອະນຸມັດເພື່ອລວມຄ່າ OT ໃນຮອບເງິນເດືອນ."],
    file: "fig-4-12-overtime.png",
    caption: "ຮູບທີ 4.12 ໜ້າຈໍການຂໍເຮັດວຽກລ່ວງເວລາ (OT)",
  },
  {
    no: "4.1.13",
    title: "ສະຫວັດດີການພະນັກງານ & ການຂໍເບີກ",
    route: "/welfare-benefits",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ຈັດການທັງສິດສະຫວັດດີການປະຈຳເດືອນ ແລະ ຄຳຂໍເບີກສະຫວັດດີການຕາມໃບບິນ ພ້ອມກວດສອບວົງເງິນສູງສຸດປະຈຳປີ.",
    steps: ["HR ກົດ 'ກຳນົດສິດສະຫວັດດີການປະຈຳ' ໃຫ້ພະນັກງານແຕ່ລະຄົນ.", "ພະນັກງານກົດ 'ຍື່ນຂໍເບີກສະຫວັດດີການ' ພ້ອມເລກໃບບິນ ແລະ ລໍຖ້າອະນຸມັດ."],
    file: "fig-4-13-welfare.png",
    caption: "ຮູບທີ 4.13 ໜ້າຈໍສະຫວັດດີການ & ການຂໍເບີກ",
  },
  {
    no: "4.1.14",
    title: "ການຄິດໄລ່ເງິນເດືອນ (Payroll) & ໃບສະລິບ (Payslip)",
    route: "/payroll",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ສ້າງຮອບຄິດໄລ່ເງິນເດືອນປະຈຳເດືອນອັດຕະໂນມັດ ລວມ OT, ສະຫວັດດີການ, ຫັກມາຊ້າ, SSO ແລະ ພາສີ ພ້ອມປຸ່ມອະນຸມັດ (DRAFT → APPROVED → PAID) ແລະ ພິມ Payslip.",
    steps: ["HR ກົດ 'ສ້າງຮອບຄິດໄລ່ເງິນເດືອນໃໝ່' ເລືອກປີ-ເດືອນ.", "ກວດສອບຕາຕະລາງ, ກົດອະນຸມັດ/ຈ່າຍເງິນ ແລະ ກົດ 'Payslip' ເພື່ອພິມສະລິບ."],
    file: "fig-4-14-payroll.png",
    caption: "ຮູບທີ 4.14 ໜ້າຈໍຄິດໄລ່ເງິນເດືອນ (Payroll)",
  },
  {
    no: "4.1.15",
    title: "ການປະເມີນຜົນງານ (KPI) & ການຝຶກອົບຮົມ",
    route: "/performance",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ປະເມີນ KPI ແບບຖ່ວງນ້ຳໜັກອັດຕະໂນມັດ (ຄິດໄລ່ເກຣດ A–F) ແລະ ບັນທຶກປະຫວັດການຝຶກອົບຮົມ/ໃບຢັ້ງຢືນພະນັກງານ.",
    steps: ["ກົດ 'ປະເມີນ KPI ໃໝ່' ໃຫ້ຄະແນນແຕ່ລະເກນຕາມນ້ຳໜັກ %.", "ສະຫຼັບແທັບ 'ປະຫວັດການຝຶກອົບຮົມ' ເພື່ອບັນທຶກຫຼັກສູດ ແລະ ໃບຢັ້ງຢືນ."],
    file: "fig-4-15-performance.png",
    caption: "ຮູບທີ 4.15 ໜ້າຈໍປະເມີນ KPI & ການຝຶກອົບຮົມ",
  },
];

const PRINTOUT_SCREENS: ScreenSpec[] = [
  {
    no: "4.2.1",
    title: "ໃບລາຍງານຂໍ້ມູນພະນັກງານ ແລະ ສັນຍາຈ້າງ (Print-Out A4)",
    route: "/reports?tab=employees",
    roles: "ADMIN / MANAGER",
    overview: "ແບບຟອມລາຍງານພ້ອມພິມຂະໜາດ A4 ພ້ອມຫົວເອກະສານທາງການລາວ, ຊື່-ທີ່ຢູ່ອົງກອນປັດຈຸບັນ, ຕາຕະລາງທະບຽນພະນັກງານ/ສັນຍາຈ້າງ/ເງິນເດືອນພື້ນຖານ ແລະ ຊ່ອງລົງລາຍເຊັນ 3 ຝ່າຍ.",
    steps: ["ເຂົ້າເມນູ 'ສູນລາຍງານ A4 ພ້ອມພິມ' → ເລືອກແທັບ '1. ພະນັກງານ & ສັນຍາ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-16-report-employees.png",
    caption: "ຮູບທີ 4.16 ໃບລາຍງານຂໍ້ມູນພະນັກງານ ແລະ ສັນຍາຈ້າງ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.2",
    title: "ໃບລາຍງານການສະແກນເຂົ້າ-ອອກວຽກ (Print-Out A4)",
    route: "/reports?tab=attendance",
    roles: "ADMIN / MANAGER",
    overview: "ໃບລາຍງານປະຫວັດການສະແກນເຂົ້າ-ອອກວຽກທັງ 4 ຮູບແບບ (QR/Barcode, GPS+Photo, Kiosk PIN, CSV Import) ສະແດງເວລາເຂົ້າ-ອອກ, ຊົ່ວໂມງເຮັດວຽກ ແລະ ສະຖານະ.",
    steps: ["ເລືອກແທັບ '2. ສະແກນເຂົ້າ-ອອກ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-17-report-attendance.png",
    caption: "ຮູບທີ 4.17 ໃບລາຍງານການສະແກນເຂົ້າ-ອອກວຽກ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.3",
    title: "ໃບລາຍງານສະຫຼຸບມາຊ້າ ແລະ ການເຮັດວຽກລ່ວງເວລາ OT (Print-Out A4)",
    route: "/reports?tab=late-ot",
    roles: "ADMIN / MANAGER",
    overview: "ສະຫຼຸບລາຍການຂໍເຮັດວຽກລ່ວງເວລາ (OT), ຊົ່ວໂມງ, ອັດຕາຄູນ ແລະ ສະຖານະການອະນຸມັດສຳລັບປະກອບການເບີກຈ່າຍເງິນເດືອນ.",
    steps: ["ເລືອກແທັບ '3. ມາຊ້າ & OT' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-18-report-late-ot.png",
    caption: "ຮູບທີ 4.18 ໃບລາຍງານສະຫຼຸບການເຮັດວຽກລ່ວງເວລາ OT (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.4",
    title: "ໃບລາຍງານການລາພັກ ແລະ ຍອດໂຄຕ້າວັນພັກຄົງເຫຼືອ (Print-Out A4)",
    route: "/reports?tab=leave",
    roles: "ADMIN / MANAGER",
    overview: "ສະແດງທັງປະຫວັດການຂໍລາພັກ ແລະ ຕາຕະລາງຍອດໂຄຕ້າວັນພັກຄົງເຫຼືອປະຈຳປີຂອງພະນັກງານແຕ່ລະຄົນຕາມປະເພດທີ່ກຳນົດ.",
    steps: ["ເລືອກແທັບ '4. ລາພັກ & ໂຄຕ້າ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-19-report-leave.png",
    caption: "ຮູບທີ 4.19 ໃບລາຍງານການລາພັກ ແລະ ໂຄຕ້າວັນພັກຄົງເຫຼືອ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.5",
    title: "ໃບລາຍງານສະຫວັດດີການ ແລະ ການເບີກຈ່າຍ (Print-Out A4)",
    route: "/reports?tab=welfare",
    roles: "ADMIN / MANAGER",
    overview: "ສະຫຼຸບລາຍການຂໍເບີກສະຫວັດດີການພະນັກງານ (ຄ່າປິ່ນປົວ, ກອງທຶນ, ອຸດໜູນພິເສດ), ຈຳນວນເງິນ ແລະ ສະຖານະອະນຸມັດ.",
    steps: ["ເລືອກແທັບ '5. ສະຫວັດດີການ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-20-report-welfare.png",
    caption: "ຮູບທີ 4.20 ໃບລາຍງານສະຫວັດດີການ ແລະ ການເບີກຈ່າຍ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.6",
    title: "ໃບລາຍງານສະຫຼຸບການຈ່າຍເງິນເດືອນ Monthly Payroll Summary (Print-Out A4)",
    route: "/reports?tab=payroll",
    roles: "ADMIN",
    overview: "ໃບສະຫຼຸບຍອດເງິນເດືອນປະຈຳງວດ (ຈຳນວນພະນັກງານ, ລວມລາຍຮັບ Gross, ລວມລາຍການຫັກ Deductions ແລະ ຍອດຈ່າຍສຸດທິ Net) ສຳລັບສະເໜີຜູ້ອຳນວຍການເຊັນອະນຸມັດ.",
    steps: ["ເລືອກແທັບ '6. ສະຫຼຸບເງິນເດືອນ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-21-report-payroll.png",
    caption: "ຮູບທີ 4.21 ໃບລາຍງານສະຫຼຸບການຈ່າຍເງິນເດືອນ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.7",
    title: "ໃບລາຍງານຜົນການປະເມີນ KPI ພະນັກງານ (Print-Out A4)",
    route: "/reports?tab=kpi",
    roles: "ADMIN / MANAGER",
    overview: "ໃບສະຫຼຸບຜົນການປະເມີນຜົນງານ KPI ປະຈຳຮອບ ສະແດງຄະແນນຖ່ວງນ້ຳໜັກ ແລະ ເກຣດ (A–F) ຂອງພະນັກງານແຕ່ລະພະແນກ.",
    steps: ["ເລືອກແທັບ '7. KPI & ຝຶກອົບຮົມ' → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-22-report-kpi.png",
    caption: "ຮູບທີ 4.22 ໃບລາຍງານຜົນການປະເມີນ KPI ພະນັກງານ (Print-Out A4)",
    maxH: 460,
  },
  {
    no: "4.2.8",
    title: "ໃບສະລິບເງິນເດືອນພະນັກງານ — Employee Payslip (Print-Out A4)",
    route: "/payroll/payslip/[itemId]",
    roles: "ADMIN / EMPLOYEE",
    overview: "ໃບສະລິບເງິນເດືອນພ້ອມພິມແບບທາງການ ແຍກຝັ່ງລາຍຮັບ (ເງິນເດືອນພື້ນຖານ, OT, ສະຫວັດດີການ, ໂບນັດ) ແລະ ຝັ່ງລາຍການຫັກ (ມາຊ້າ, ປະກັນສັງຄົມ, ພາສີ) ພ້ອມຍອດຮັບສຸດທິ, ບັນຊີທະນາຄານ ແລະ ຊ່ອງລົງລາຍເຊັນ.",
    steps: ["ໄປທີ່ໜ້າ Payroll → ກົດປຸ່ມ 'Payslip' ທ້າຍແຖວພະນັກງານ → ກົດ 'ພິມເອກະສານ A4'."],
    file: "fig-4-23-payslip.png",
    caption: "ຮູບທີ 4.23 ໃບສະລິບເງິນເດືອນພະນັກງານ — Employee Payslip (Print-Out A4)",
    maxH: 480,
  },
  {
    no: "4.2.9",
    title: "ບັດປະຈຳຕົວພະນັກງານພ້ອມ QR Code (Print-Out)",
    route: "/reports/id-cards",
    roles: "ADMIN / MANAGER / EMPLOYEE",
    overview: "ແບບຟອມພິມບັດປະຈຳຕົວພະນັກງານພ້ອມ QR Code ປະຈຳຕົວທີ່ໃຊ້ສະແກນເຂົ້າ-ອອກວຽກຜ່ານກ້ອງ ຫຼື ເຄື່ອງສະແກນ Kiosk ໄດ້ທັນທີ.",
    steps: ["ເປີດເມນູ 'ບັດພະນັກງານ QR Code' → ກົດ 'ພິມບັດພະນັກງານທັງໝົດ'."],
    file: "fig-4-24-id-cards.png",
    caption: "ຮູບທີ 4.24 ບັດປະຈຳຕົວພະນັກງານພ້ອມ QR Code (Print-Out)",
    maxH: 460,
  },
];

export function buildChapter4(): DocBlock[] {
  const blocks: DocBlock[] = [
    { type: "chapter", no: "ບົດທີ 4", title: "ຄູ່ມືການນຳໃຊ້ໂປຣແກຣມ" },
    { type: "h2", text: "4.1 ການນຳໃຊ້ໜ້າຈໍຫຼັກ ແລະ ໂມດູນການດຳເນີນງານ" },
    {
      type: "para",
      indent: true,
      text: "ສ່ວນນີ້ອະທິບາຍວິທີການນຳໃຊ້ໜ້າຈໍຫຼັກທັງໝົດຂອງລະບົບ HRMS (Multi-Organization) ຕັ້ງແຕ່ການເຂົ້າສູ່ລະບົບ, ການຕັ້ງຄ່າອົງກອນ/ນະໂຍບາຍກຳນົດເອງ, ການສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ, ການລາພັກ, OT, ສະຫວັດດີການ, ການຄິດໄລ່ເງິນເດືອນ ແລະ KPI.",
    },
  ];

  for (const s of UI_SCREENS) {
    blocks.push({ type: "h3", text: `${s.no} ${s.title} (${s.route})` });
    blocks.push({ type: "para", bold: true, text: `ສິດຜູ້ໃຊ້ງານ: ${s.roles} | ເສັ້ນທາງ: ${s.route}` });
    blocks.push({ type: "para", indent: true, text: s.overview });
    s.steps.forEach((st, idx) => {
      blocks.push({ type: "numbered", prefix: `${idx + 1}.`, text: st });
    });
    blocks.push({ type: "figure", file: s.file, caption: s.caption, maxH: s.maxH ?? 300 });
  }

  blocks.push({ type: "h2", text: "4.2 ຕົວຢ່າງໃບລາຍງານ ແລະ ເອກະສານພ້ອມພິມ (A4 Print-Outs)" });
  blocks.push({
    type: "para",
    indent: true,
    text: "ສ່ວນນີ້ສະແດງຕົວຢ່າງໃບລາຍງານທາງການລາວຂະໜາດ A4 ທີ່ພິມອອກຈາກລະບົບຈິງ (Print-Out View) ຄົບທັງ 7 ລາຍງານ, ໃບສະລິບເງິນເດືອນ (Payslip) ແລະ ບັດປະຈຳຕົວພະນັກງານ QR Code:",
  });

  for (const s of PRINTOUT_SCREENS) {
    blocks.push({ type: "h3", text: `${s.no} ${s.title} (${s.route})` });
    blocks.push({ type: "para", bold: true, text: `ສິດຜູ້ໃຊ້ງານ: ${s.roles} | ເສັ້ນທາງ: ${s.route}` });
    blocks.push({ type: "para", indent: true, text: s.overview });
    s.steps.forEach((st, idx) => {
      blocks.push({ type: "numbered", prefix: `${idx + 1}.`, text: st });
    });
    blocks.push({ type: "figure", file: s.file, caption: s.caption, maxH: s.maxH ?? 440 });
  }

  blocks.push({ type: "h2", text: "4.3 ການກວດສອບປະຫວັດການໃຊ້ງານລະບົບ (Audit Logs)" });
  blocks.push({ type: "para", bold: true, text: "ສິດຜູ້ໃຊ້ງານ: ADMIN | ເສັ້ນທາງ: /audit-logs" });
  blocks.push({
    type: "para",
    indent: true,
    text: "ລະບົບບັນທຶກທຸກການເຄື່ອນໄຫວສຳຄັນ (Create/Update/Delete, ການສະແກນເຂົ້າ-ອອກ, ການອະນຸມັດລາພັກ/OT/ສະຫວັດດີການ ແລະ ການຄິດໄລ່ Payroll) ເພື່ອໃຫ້ຜູ້ບໍລິຫານກວດສອບຍ້ອນຫຼັງໄດ້ຕະຫຼອດເວລາ.",
  });
  blocks.push({ type: "figure", file: "fig-4-25-audit-logs.png", caption: "ຮູບທີ 4.25 ໜ້າຈໍປະຫວັດການໃຊ້ງານລະບົບ (Audit Logs)", maxH: 300 });

  return blocks;
}
