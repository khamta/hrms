import type { DocBlock } from "../types";

export function buildChapter2(): DocBlock[] {
  return [
    { type: "chapter", no: "ບົດທີ 2", title: "ທິດສະດີພື້ນຖານທີ່ກ່ຽວຂ້ອງ" },

    // =========================================================================
    // 2.1 SYSTEM ANALYSIS THEORY
    // =========================================================================
    { type: "h2", text: "2.1 ຄວາມຮູ້ກ່ຽວກັບການວິເຄາະລະບົບ" },

    { type: "h3", text: "2.1.1 ລະບົບແມ່ນຫຍັງ?" },
    {
      type: "para",
      indent: true,
      text: "ລະບົບ (System) ແມ່ນກຸ່ມຂອງອົງປະກອບທີ່ມີຄວາມສຳພັນກັນ, ເຮັດວຽກຮ່ວມກັນເພື່ອຈຸດປະສົງອັນດຽວກັນພາຍໃຕ້ສະພາບແວດລ້ອມສະເພາະຢ່າງ ເຊັ່ນ: ລະບົບຄຸ້ມຄອງພະນັກງານ (HRMS) ມີຈຸດປະສົງເພື່ອບໍລິຫານຈັດການບຸກຄະລາກອນ, ການລົງເວລາເຮັດວຽກ, ວັນພັກ, ສະຫວັດດີການ ແລະ ເງິນເດືອນໃຫ້ເປັນລະບົບ. ລະບົບປະກອບມີ ບຸກຄະລາກອນ, ເຄື່ອງມື, ວັດສະດຸ, ວິທີການ ແລະ ການຈັດການ. ລະບົບໜຶ່ງຈະປະກອບດ້ວຍລະບົບຍ່ອຍ (Subsystem) ໂດຍແຕ່ລະສ່ວນມີໜ້າທີ່ສະເພາະ ແລະ ເຮັດວຽກປະສານກັນເພື່ອບັນລຸເປົ້າໝາຍລວມ.",
    },
    { type: "para", text: "1) ສິ່ງທີ່ຄວນຮູ້ເມື່ອອອກແບບລະບົບ:", bold: true },
    { type: "bullet", text: "(What) ລະບົບມີວັດຖຸປະສົງແນວໃດ, ມີແຜນງານຂັ້ນຕອນແນວໃດ ເພື່ອນຳໄປສູ່ຄວາມສຳເລັດ." },
    { type: "bullet", text: "(How) ມີວິທີການແນວໃດ, ຕ້ອງໃຊ້ເຄື່ອງມື ແລະ ເຕັກໂນໂລຊີໃດເພື່ອໃຫ້ວຽກງານສຳເລັດວ່ອງໄວ." },
    { type: "bullet", text: "(When) ການເລີ່ມດຳເນີນງານ ແລະ ຜົນສຳເລັດຂອງງານຈະສຳເລັດເມື່ອໃດ ມີການຈັດຕາຕະລາງການເຮັດວຽກຢ່າງມີລະບົບ." },
    { type: "bullet", text: "(Who) ບຸກຄົນໃດຮັບຜິດຊອບ ໝາຍເຖິງການກຳນົດໜ້າທີ່ ແລະ ສິດການເຂົ້າເຖິງຂອງແຕ່ລະຕຳແໜ່ງໃນລະບົບ (ADMIN / MANAGER / EMPLOYEE)." },

    { type: "h3", text: "2.1.2 ຂໍ້ມູນທີ່ຜ່ານການປ່ຽນແປງໃຫ້ເປັນຂໍ້ມູນຂ່າວສານ" },
    {
      type: "para",
      indent: true,
      text: "ລະບົບຂໍ້ມູນຂ່າວສານໝາຍເຖິງການລວບລວມອົງປະກອບຕ່າງໆ ຄື: ຂໍ້ມູນດິບ (ເຊັ່ນ ປະຫວັດພະນັກງານ, ເວລາສະແກນເຂົ້າ-ອອກ, ໃບຂໍລາພັກ, ຄຳຂໍເບີກສະຫວັດດີການ), ການປະມວນຜົນ ແລະ ການເຊື່ອມໂຍງເຄືອຂ່າຍ ເພື່ອນຳເຂົ້າ (Input) ສູ່ລະບົບແລ້ວນຳມາຜ່ານຂະບວນການປະມວນຜົນ (Process) ດ້ວຍຄອມພິວເຕີເພື່ອຮຽບຮຽງ, ຄິດໄລ່ມາຊ້າ/OT/ໂຄຕ້າ/ເງິນເດືອນ ແລະ ຈັດເກັບ ເພື່ອໃຫ້ໄດ້ຜົນຮັບ (Output) ເປັນລາຍງານ A4, ໃບສະລິບເງິນເດືອນ ແລະ ບັດ QR Code ທີ່ສະໜັບສະໜູນການຕັດສິນໃຈຂອງຜູ້ບໍລິຫານ.",
    },
    { type: "figure", file: "fig-2-1-info-system.png", caption: "ຮູບທີ 2.1 ສະແດງລະບົບຂໍ້ມູນຂ່າວສານໃນລະບົບ HRMS", maxW: 460, maxH: 140 },

    { type: "h3", text: "2.1.3 ຂໍ້ມູນຂ່າວສານ (Information)" },
    {
      type: "para",
      indent: true,
      text: "ເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານ ຄືການປະສົມປະສານການໃຊ້ງານລະຫວ່າງເຕັກໂນໂລຊີທາງຄອມພິວເຕີ (ຮາດແວ ແລະ ຊອບແວ) ກັບເຕັກໂນໂລຊີທາງການສື່ສານ (ຂໍ້ມູນ, ຮູບພາບ, ພິກັດ GPS, QR Code ແລະ ເຄືອຂ່າຍ) ເພື່ອຊ່ວຍໃຫ້ການຕິດຕໍ່ສື່ສານ ແລະ ການຄຸ້ມຄອງບຸກຄະລາກອນພາຍໃນຫຼາຍອົງກອນມີຄວາມສະດວກ, ຖືກຕ້ອງ ແລະ ວ່ອງໄວຂຶ້ນ.",
    },

    { type: "h3", text: "2.1.4 ນັກວິເຄາະລະບົບ (System Analyst: SA)" },
    {
      type: "para",
      indent: true,
      text: "ນັກວິເຄາະລະບົບເປັນຄົນກາງໃນການຕິດຕໍ່ລະຫວ່າງລະບົບຂໍ້ມູນຂ່າວສານກັບກຸ່ມຜູ້ທີ່ກ່ຽວຂ້ອງ ເຊິ່ງໄດ້ແກ່ ເຈົ້າຂອງລະບົບ (System Owner), ຜູ້ໃຊ້ລະບົບ (System User — HR, ຫົວໜ້າພະແນກ, ພະນັກງານ) ແລະ ຜູ້ສ້າງລະບົບ (System Builders) ເພື່ອພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານຂອງອົງກອນຂຶ້ນມາ. ໜ້າທີ່ຂອງນັກວິເຄາະລະບົບແບ່ງອອກເປັນ 2 ສ່ວນ ຄື: ວິເຄາະລະບົບ ແລະ ອອກແບບລະບົບ.",
    },

    { type: "h3", text: "2.1.5 ໜ້າທີ່ຫຼັກຂອງນັກວິເຄາະລະບົບ" },
    { type: "numbered", prefix: "1)", text: "ວິເຄາະລະບົບ (System Analysis): ເປັນການສຶກສາ, ວິເຄາະ ແລະ ໄຈ້ແຍກບັນຫາທີ່ເກີດຂຶ້ນໃນລະບົບການຄຸ້ມຄອງພະນັກງານ ພ້ອມທັງສະເໜີແນວທາງແກ້ໄຂຕາມຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ງານ ແລະ ຄວາມເໝາະສົມຕໍ່ສະຖານະການເງິນຂອງອົງກອນ." },
    { type: "numbered", prefix: "2)", text: "ອອກແບບລະບົບ (System Design): ເປັນການອອກແບບ ແລະ ກຳນົດຄຸນສົມບັດທາງເຕັກນິກໂດຍນຳເອົາລະບົບຄອມພິວເຕີມາປະຍຸກໃຊ້ ເພື່ອແກ້ໄຂບັນຫາທີ່ໄດ້ເຮັດການວິເຄາະມາແລ້ວນັ້ນ." },

    { type: "h3", text: "2.1.6 ຄຸນສົມບັດຂອງນັກວິເຄາະລະບົບທີ່ດີ" },
    { type: "numbered", prefix: "1)", text: "ມີຄວາມສາມາດຊຳນານທາງດ້ານຄອມພິວເຕີ ເຊັ່ນ: ຮາດແວ, ຊອບແວ ແລະ ເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານເປັນຕົ້ນ." },
    { type: "numbered", prefix: "2)", text: "ມີຄວາມຮູ້ທາງດ້ານລະບົບທຸລະກິດ, ການບໍລິຫານຊັບພະຍາກອນມະນຸດ (HRM), ກົດໝາຍແຮງງານ ແລະ ລະບົບເງິນເດືອນເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "3)", text: "ມີຄວາມເຂົ້າໃຈໃນຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ລະບົບເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "4)", text: "ຕ້ອງເປັນຄົນມັກສຳຫຼວດທີ່ສັງເກດໃນລາຍລະອຽດຕ່າງໆຂອງລະບົບລວມເຖິງອົງປະກອບທາງພາຍນອກຂອງລະບົບ ເພື່ອນຳມາເປັນຂໍ້ມູນປະກອບການພັດທະນາລະບົບ." },
    { type: "numbered", prefix: "5)", text: "ມີຈະລິຍະທຳຕໍ່ອົງປະກອບທີ່ພັດທະນາລະບົບ ບໍ່ນຳເອົາຂໍ້ມູນສ່ວນຕົວ ຫຼື ຂໍ້ມູນເງິນເດືອນທີ່ເປັນຄວາມລັບຂອງອົງກອນໄປເຜີຍແຜ່." },
    { type: "numbered", prefix: "6)", text: "ຕ້ອງເຮັດວຽກເປັນທີມງານໄດ້ຢ່າງດີ." },
    { type: "numbered", prefix: "7)", text: "ມີມະນຸດສຳພັນທີ່ດີ." },
    { type: "numbered", prefix: "8)", text: "ສາມາດຮຽນຮູ້ສິ່ງໃໝ່ໆດ້ວຍຕົນເອງເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "9)", text: "ມີຄວາມສາມາດສູງໃນການນຳສະເໜີຂໍ້ມູນໃຫ້ຜູ້ບໍລິຫານ, ຝ່າຍ HR ແລະ ຜູ້ໃຊ້ລະບົບ." },
    { type: "numbered", prefix: "10)", text: "ມີຄວາມສາມາດໃນການຕິດຕໍ່ສື່ສານເປັນພາສາອັງກິດໄດ້ດີ." },
    { type: "numbered", prefix: "11)", text: "ສາມາດເຮັດວຽກໃນສະພາວະກົດດັນໄດ້." },
    { type: "numbered", prefix: "12)", text: "ມີທັກສະໃນການສຳພາດ ແລະ ປະສານງານກັບບຸກຄົນຫຼາຍກຸ່ມ ເພື່ອໃຫ້ໄດ້ຂໍ້ມູນຢ່າງລະອຽດ ແລະ ຖືກຕ້ອງ." },

    { type: "h3", text: "2.1.7 ຈຸດປະສົງຂອງເຄື່ອງມືກະແສການໄຫຼຂອງຂໍ້ມູນ" },
    {
      type: "para",
      indent: true,
      text: "ການພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານ ເປັນການສ້າງລະບົບໃໝ່ ຫຼື ປັບປ່ຽນລະບົບງານເກົ່າທີ່ມີຢູ່ແລ້ວໃຫ້ສາມາດທຳງານໄດ້ຢ່າງມີປະສິດທິພາບ ເພື່ອແກ້ບັນຫາການດຳເນີນງານທາງທຸລະກິດໄດ້ຕາມຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ງານ.",
    },
    { type: "para", text: "1) ວົງຈອນການພັດທະນາລະບົບ (SDLC 7 ໄລຍະ):", bold: true },
    {
      type: "para",
      indent: true,
      text: "ວົງຈອນການພັດທະນາລະບົບ ຄືຂະບວນການທາງຄວາມຄິດ (Logical Process) ໃນການພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານ ແບ່ງອອກເປັນ 7 ໄລຍະ (Phase) ໄດ້ແກ່:",
    },
    { type: "numbered", prefix: "ກ.", text: "ໄລຍະການກຳນົດບັນຫາ (Problem Definition Phase): ສຶກສາບັນຫາການຈັດເກັບປະຫວັດພະນັກງານ, ການລົງເວລາເຂົ້າ-ອອກ, ວັນພັກ, ສະຫວັດດີການ ແລະ ເງິນເດືອນ." },
    { type: "numbered", prefix: "ຂ.", text: "ໄລຍະການວິເຄາະ (Analysis Phase): ວິເຄາະຂະບວນການເຮັດວຽກ, ກຳນົດສິດ RBAC 3 ລະດັບ (ADMIN/MANAGER/EMPLOYEE) ແລະ ສ້າງ Context Diagram, PHC, DFD." },
    { type: "numbered", prefix: "ຄ.", text: "ໄລຍະການອອກແບບ (Design Phase): ອອກແບບ E-R Diagram, Table Mapping 21 ຕາຕະລາງ (3NF), Data Dictionary ແລະ ໜ້າຈໍຜູ້ໃຊ້ (UI/UX)." },
    { type: "numbered", prefix: "ງ.", text: "ໄລຍະການພັດທະນາ (Development Phase): ພັດທະນາລະບົບດ້ວຍ Next.js 15, React 19, TypeScript, Prisma ORM 6 ແລະ PostgreSQL 16." },
    { type: "numbered", prefix: "ຈ.", text: "ໄລຍະການທົດລອງ (Testing Phase): ທົດສອບ Typecheck (tsc --noEmit), ຊຸດ Unit Tests (GPS Geofence, ຄິດໄລ່ມາຊ້າ, ວັນລາພັກ, OT, Payroll, KPI, i18n) ແລະ Production Build." },
    { type: "numbered", prefix: "ສ.", text: "ໄລຍະການຕິດຕັ້ງ (Implementation Phase): ຕິດຕັ້ງ Container PostgreSQL 16 ຜ່ານ Docker, Seed ຂໍ້ມູນຕົວຢ່າງ 2 ອົງກອນ ແລະ ຝຶກອົບຮົມຜູ້ໃຊ້." },
    { type: "numbered", prefix: "ຊ.", text: "ໄລຍະການບຳລຸງຮັກສາ (Maintenance Phase): ຕິດຕາມ Audit Logs, ສຳຮອງຖານຂໍ້ມູນເປັນປະຈຳ ແລະ ປັບປຸງນະໂຍບາຍວັນພັກ/ສະຫວັດດີການຕາມອົງກອນ." },

    { type: "para", text: "2) ການກຳນົດບັນຫາ (Problem Definition) ແລະ ການວິເຄາະຄວາມຕ້ອງການ (Requirement Analysis):", bold: true },
    {
      type: "para",
      indent: true,
      text: "ເລີ່ມຈາກການກຳນົດຂອບເຂດບັນຫາ, ວິເຄາະສາເຫດຂອງບັນຫາ, ສຶກສາຄວາມເປັນໄປໄດ້ (Feasibility Study) ແລະ ລວບລວມຂໍ້ມູນດ້ວຍຫຼາຍວິທີ ເຊັ່ນ: ສຶກສາເອກະສານປະກອບລະບົບ, ການສຳພາດ, ແບບສອບຖາມ ແລະ ການສັງເກດການ ແລ້ວສະຫຼຸບອອກມາເປັນ Requirement Specification ເພື່ອກຳນົດຄຸນສົມບັດຂອງລະບົບໃໝ່.",
    },

    { type: "para", text: "3) Data Flow Diagram (DFD) ແລະ ວັດຖຸປະສົງ:", bold: true },
    {
      type: "para",
      indent: true,
      text: "Data Flow Diagram ຄືເຄື່ອງມືທີ່ໃຊ້ໃນການພັດທະນາລະບົບງານ ເຊິ່ງສະແດງເຖິງຄວາມສຳພັນລະຫວ່າງ Process ກັບຂໍ້ມູນທີ່ກ່ຽວຂ້ອງ ໂດຍຊ່ວຍໃຫ້ຮູ້ວ່າ: ຂໍ້ມູນມາຈາກໃສ, ຂໍ້ມູນໄປໃສ, ຂໍ້ມູນເກັບໄວ້ໃສ ແລະ ເກີດເຫດການໃດກັບຂໍ້ມູນລະຫວ່າງທາງ. DFD ແບ່ງອອກເປັນ Context Diagram (ລະດັບສູງສຸດ), DFD Level 0 (ສະແດງຂະບວນການຫຼັກທັງໝົດ) ແລະ DFD Level 1 (ແຕກ Process ຍ່ອຍຂອງແຕ່ລະກຸ່ມ).",
    },
    {
      type: "table",
      caption: "ຕາຕະລາງທີ 2.1 ສະແດງສັນຍາລັກຂອງ DFD",
      headers: ["ຊື່", "ສັນຍາລັກ", "ລາຍລະອຽດ"],
      colWidths: [25, 25, 50],
      rows: [
        ["Source / Destination (External Entity)", "ກ່ອງສີ່ຫຼ່ຽມ", "ບຸກຄົນ, ອົງກອນ ຫຼື ໜ່ວຍງານພາຍນອກທີ່ຕິດຕໍ່ກັບລະບົບ (HR Admin, Manager, Employee)"],
        ["Process", "ວົງມົນ / ສີ່ຫຼ່ຽມມຸມມົນ", "ສັນຍາລັກຂອງການປະມວນຜົນຂໍ້ມູນ (1.0 ຂໍ້ມູນພື້ນຖານ, 2.0 ດຳເນີນງານ, 3.0 ລາຍງານ)"],
        ["Data Store", "ສີ່ຫຼ່ຽມເປີດຂ້າງ", "ສັນຍາລັກການເກັບຂໍ້ມູນ (ແຟ້ມຂໍ້ມູນ / ຕາຕະລາງຖານຂໍ້ມູນ D1–D13)"],
        ["Data Flow", "ເສັ້ນລູກສອນ", "ສັນຍາລັກເສັ້ນທາງການໄຫຼຂອງຂໍ້ມູນ"],
      ],
    },

    { type: "para", text: "4) ແບບຈຳລອງຄວາມສຳພັນລະຫວ່າງຂໍ້ມູນ (E-R Model):", bold: true },
    {
      type: "para",
      indent: true,
      text: "Entity-Relationship Model (E-R Model) ເປັນແບບຈຳລອງຂໍ້ມູນທີ່ພັດທະນາໂດຍ Peter Pin Chen ໃນປີ ຄ.ສ 1976 ໃຊ້ເພື່ອອອກແບບຖານຂໍ້ມູນໃນລະດັບແນວຄິດທີ່ເປັນອິດສະຫຼະຈາກ Software ໂດຍປະກອບດ້ວຍ Entity, Attribute ແລະ ຄວາມສຳພັນ (Relationship) 3 ແບບ ຄື:",
    },
    { type: "bullet", text: "One-to-One Relationship (1:1): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Entity Y ພຽງໜຶ່ງລາຍການ ເຊັ່ນ: 1 ບັນຊີຜູ້ໃຊ້ (User) ເຊື່ອມໂຍງກັບ 1 ພະນັກງານ (Employee)." },
    { type: "figure", file: "fig-2-2-er-1-1.png", caption: "ຮູບທີ 2.2 ສະແດງການພົວພັນ 1 ຕໍ່ 1 (User 1 : 1 Employee)", maxW: 440, maxH: 120 },
    { type: "bullet", text: "One-to-Many Relationship (1:M): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Entity Y ໄດ້ຫຼາຍລາຍການ ເຊັ່ນ: 1 ພະແນກ (Department) ມີໄດ້ຫຼາຍພະນັກງານ (Employee)." },
    { type: "figure", file: "fig-2-3-er-1-m.png", caption: "ຮູບທີ 2.3 ສະແດງການພົວພັນ 1 ຕໍ່ M (Department 1 : M Employee)", maxW: 440, maxH: 120 },
    { type: "bullet", text: "Many-to-Many Relationship (M:M): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Y ຫຼາຍລາຍການ ແລະ Y ກໍສຳພັນກັບ X ຫຼາຍລາຍການ ເຊັ່ນ: ພະນັກງານ (Employee) ກັບ ປະເພດສະຫວັດດີການ (WelfareType) ເຊິ່ງແປງເປັນ 1:M ຜ່ານຕາຕະລາງກາງ employee_welfare." },
    { type: "figure", file: "fig-2-4-er-m-m.png", caption: "ຮູບທີ 2.4 ສະແດງການພົວພັນ M ຕໍ່ M (Employee M : M WelfareType)", maxW: 440, maxH: 120 },

    {
      type: "table",
      caption: "ຕາຕະລາງທີ 2.2 ສະແດງສັນຍາລັກທີ່ໃຊ້ໃນການຈຳລອງ ER",
      headers: ["ສັນຍາລັກ", "ຄວາມໝາຍ"],
      colWidths: [35, 65],
      rows: [
        ["Entity (ສີ່ຫຼ່ຽມ)", "ກຸ່ມຂໍ້ມູນຫຼັກ ເຊັ່ນ Organization, Department, Employee, AttendanceRecord, PayrollRun"],
        ["Weak Entity (ສີ່ຫຼ່ຽມຂອບຄູ່)", "Entity ທີ່ຕ້ອງອາໄສ Entity ຫຼັກຈຶ່ງຈະມີຄວາມໝາຍ ເຊັ່ນ PayrollItem, PerformanceEvaluationItem"],
        ["Relationship (ເຂົ້າຫຼາມຕັດ)", "ຄວາມສຳພັນລະຫວ່າງ Entity"],
        ["Associative Entity (ແປງ M:N → 1:M)", "ຕາຕະລາງກາງ ເຊັ່ນ employee_welfare, leave_balances, payroll_items"],
        ["Attribute (ວົງຣີ)", "ຄຸນລັກສະນະ ຫຼື ຟິວຂໍ້ມູນຂອງ Entity"],
        ["Primary Key (ຂີດກ້ອງ PK)", "Attribute ທີ່ເປັນຄີຫຼັກລະບຸເອກະລັກບໍ່ຊ້ຳກັນ (id)"],
        ["Foreign Key (FK)", "Attribute ທີ່ອ້າງອີງໄປຫາ Primary Key ຂອງອີກຕາຕະລາງໜຶ່ງ (organizationId, employeeId)"],
      ],
    },

    { type: "para", text: "5) ຂັ້ນຕອນໃນການອອກແບບຖານຂໍ້ມູນໂດຍໃຊ້ E-R Model:", bold: true },
    { type: "bullet", text: "ສຶກສາລັກສະນະໜ້າທີ່ຂອງລະບົບ HRM ແລະ ຂໍ້ມູນທັງໝົດທີ່ກ່ຽວຂ້ອງໃນຫຼາຍອົງກອນ." },
    { type: "bullet", text: "ກຳນົດ Entity ທັງໝົດທີ່ຄວນມີໃນຖານຂໍ້ມູນ (Organization, Department, Position, WorkShift, Employee, LeaveType, Holiday, WelfareType, AttendanceRecord, LeaveRequest, OvertimeRequest, WelfareClaim, PayrollRun, PayrollItem, PerformanceEvaluation, TrainingRecord)." },
    { type: "bullet", text: "ກຳນົດປະເພດຄວາມສຳພັນລະຫວ່າງ Entity (1:1, 1:M, M:M)." },
    { type: "bullet", text: "ກຳນົດ Attribute, ປະເພດຂໍ້ມູນ, ຄີຫຼັກ (PK), ຄີເອກະລັກ (UK) ແລະ ຄີນອກ (FK) ຂອງແຕ່ລະ Entity ແລ້ວແຕ້ມ E-R Diagram ແລະ Table Mapping." },

    // =========================================================================
    // 2.2 PROGRAMMING LANGUAGES & FRAMEWORKS (ORIGIN, MEANING, FEATURES)
    // =========================================================================
    { type: "h2", text: "2.2 ຄວາມຮູ້ກ່ຽວກັບພາສາ ແລະ ເຟຣມເວີກທີ່ໃຊ້ໃນການພັດທະນາລະບົບ" },
    {
      type: "para",
      indent: true,
      text: "ເພື່ອໃຫ້ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ (HRMS) ມີຄວາມທັນສະໄໝ, ນຳໃຊ້ໄດ້ກັບຫຼາຍອົງກອນຜ່ານເວັບບຣາວເຊີໂດຍບໍ່ຕ້ອງຕິດຕັ້ງໂປຣແກຣມລົງເຄື່ອງລູກຂ່າຍ, ຮອງຮັບກ້ອງ/GPS/QR Code, ປອດໄພ ແລະ ງ່າຍຕໍ່ການບຳລຸງຮັກສາ ຜູ້ສຶກສາຈຶ່ງເລືອກໃຊ້ພາສາ ແລະ ເຟຣມເວີກມາດຕະຖານອຸດສາຫະກຳດັ່ງນີ້:",
    },

    { type: "h3", text: "2.2.1 ພາສາ TypeScript (ທີ່ມາ, ຄວາມໝາຍ ແລະ ຈຸດເດັ່ນ)" },
    {
      type: "para",
      indent: true,
      text: "TypeScript ແມ່ນພາສາໂປຣແກຣມແບບ Open-Source ທີ່ພັດທະນາໂດຍບໍລິສັດ Microsoft ແລະ ເປີດໂຕຄັ້ງທຳອິດໃນປີ ຄ.ສ 2012. TypeScript ເປັນພາສາທີ່ຕໍ່ຍອດມາຈາກ JavaScript (Superset of JavaScript) ໂດຍເພີ່ມລະບົບການກຳນົດຊະນິດຂໍ້ມູນແບບຄົງທີ່ (Static Type Checking) ເຂົ້າມາ ເຮັດໃຫ້ສາມາດກວດຈັບຂໍ້ຜິດພາດໄດ້ຕັ້ງແຕ່ຂັ້ນຕອນການຂຽນໂຄ້ດ ກ່ອນທີ່ຈະນຳໄປລັນຈິງ.",
    },
    { type: "bullet", text: "ປ້ອງກັນຂໍ້ຜິດພາດດ້ານຊະນິດຂໍ້ມູນ (Type Safety): ເຊັ່ນ ການຄິດໄລ່ເງິນເດືອນພື້ນຖານ, ຄ່າ OT, ສະຫວັດດີການ, ຫັກມາຊ້າ, ປະກັນສັງຄົມ ແລະ ພາສີລາຍໄດ້ ຈະຖືກກວດສອບໃຫ້ເປັນຕົວເລກ (number/Decimal) ສະເໝີ." },
    { type: "bullet", text: "ຮອງຮັບການແນະນຳໂຄ້ດອັດຕະໂນມັດ (IntelliSense): ຊ່ວຍໃຫ້ນັກພັດທະນາຂຽນໂຄ້ດໄດ້ໄວ ແລະ ຫຼຸດຄວາມຜິດພາດຈາກການພິມຊື່ຟິວຜິດ." },
    { type: "bullet", text: "ເຊື່ອມຕໍ່ກັບ Prisma ORM ໄດ້ຢ່າງສົມບູນ: ຊື່ຕາຕະລາງທັງ 21 ຕາຕະລາງ ແລະ ຟິວໃນຖານຂໍ້ມູນ PostgreSQL ຈະຖືກແປງເປັນ TypeScript Type ອັດຕະໂນມັດ." },
    {
      type: "code",
      lines: [
        "// ຕົວຢ່າງການກຳນົດໂຄງສ້າງຂໍ້ມູນການຄິດໄລ່ເງິນເດືອນພະນັກງານດ້ວຍ TypeScript",
        "interface PayrollCalculationInput {",
        "  baseSalary: number;",
        "  otAmount: number;",
        "  welfareAllowance: number;",
        "  lateMinutes: number;",
        "  ssoDeduction: number;",
        "}",
      ],
    },

    { type: "h3", text: "2.2.2 ໄລບຣາຣີ React 19 (ທີ່ມາ, ຄວາມໝາຍ ແລະ ການເຮັດວຽກ)" },
    {
      type: "para",
      indent: true,
      text: "React ແມ່ນໄລບຣາຣີ JavaScript/TypeScript ສຳລັບສ້າງສ່ວນຕິດຕໍ່ຜູ້ໃຊ້ (User Interface: UI) ທີ່ພັດທະນາໂດຍທີມວິສະວະກອນຂອງບໍລິສັດ Meta (Facebook) ແລະ ເປີດໃຫ້ໃຊ້ງານແບບ Open-Source ໃນປີ ຄ.ສ 2013. ຫຼັກການຫຼັກຂອງ React ຄືການແບ່ງໜ້າຈໍອອກເປັນອົງປະກອບຍ່ອຍໆທີ່ນຳກັບມາໃຊ້ຊ້ຳໄດ້ (Component-Based Architecture) ເຊັ່ນ: ຕາຕະລາງ CRUD (<MasterCrud />), ປຸ່ມກົດ (<Button />), ກ່ອງ Modal (<Modal />) ແລະ ຫົວລາຍງານທາງການລາວ (<OfficialPrintHeader />).",
    },
    {
      type: "para",
      indent: true,
      text: "ໃນເວີຊັນ React 19 ໄດ້ເພີ່ມຄວາມສາມາດດ້ານ Server Components ແລະ Hooks ທີ່ຊ່ວຍໃຫ້ໜ້າຈໍສະແກນເຂົ້າ-ອອກວຽກ, ການອະນຸມັດລາພັກ/OT/ສະຫວັດດີການ ແລະ ການຄິດໄລ່ເງິນເດືອນຕອບສະໜອງໄດ້ຢ່າງວ່ອງໄວທັນທີໂດຍບໍ່ຕ້ອງໂຫຼດໜ້າເວັບໃໝ່ທັງໝົດ.",
    },

    { type: "h3", text: "2.2.3 ເຟຣມເວີກ Next.js 15 (ທີ່ມາ, ຄວາມໝາຍ ແລະ ໂຄງສ້າງ App Router)" },
    {
      type: "para",
      indent: true,
      text: "Next.js ແມ່ນເຟຣມເວີກ Full-Stack Web ທີ່ພັດທະນາຕໍ່ຍອດຈາກ React ໂດຍບໍລິສັດ Vercel ໃນປີ ຄ.ສ 2016. Next.js 15 ນຳໃຊ້ໂຄງສ້າງ App Router ທີ່ລວມທັງສ່ວນ Frontend (ໜ້າຈໍຜູ້ໃຊ້) ແລະ Backend (REST API Routes) ໄວ້ໃນໂປຣເຈັກດຽວກັນ.",
    },
    { type: "bullet", text: "File-based Routing: ການສ້າງໂຟນເດີໃນ src/app/(dashboard)/ ເຊັ່ນ /organizations, /employees, /attendance-scan, /leave-requests, /welfare-benefits, /payroll, /reports ຈະກາຍເປັນເສັ້ນທາງ URL ໂດຍອັດຕະໂນມັດ." },
    { type: "bullet", text: "Server Components (RSC): ດຶງຂໍ້ມູນຈາກ PostgreSQL ຢູ່ຝັ່ງເຊີເວີໂດຍກົງ ສຳລັບ Dashboard, ລາຍງານ A4, ບັດ QR Code ແລະ ໃບສະລິບ Payslip ເຮັດໃຫ້ປອດໄພ ແລະ ໂຫຼດໄວ." },
    { type: "bullet", text: "API Routes + Zod Validation: ທຸກຄຳສັ່ງ POST/PUT/PATCH/DELETE ຖືກກວດສອບສິດ RBAC ແລະ ຄວາມຖືກຕ້ອງຂອງຂໍ້ມູນດ້ວຍ Zod Schema ຝັ່ງເຊີເວີກ່ອນບັນທຶກລົງຖານຂໍ້ມູນ." },

    { type: "h3", text: "2.2.4 Tailwind CSS v4, Auth.js v5, ລະບົບຫຼາຍພາສາ (i18n) ແລະ QR/GPS" },
    { type: "bullet", text: "Tailwind CSS v4 (ພັດທະນາໂດຍ Tailwind Labs ປີ 2017): ເຟຣມເວີກ CSS ແບບ Utility-First ຊ່ວຍອອກແບບໜ້າຈໍໃຫ້ສະອາດຕາ, ຮອງຮັບໜ້າຈໍທຸກຂະໜາດ ແລະ ຮອງຮັບ @media print ສຳລັບການພິມລາຍງານ A4, ບັດພະນັກງານ ແລະ ໃບສະລິບເງິນເດືອນ." },
    { type: "bullet", text: "Auth.js v5 (NextAuth): ລະບົບຢືນຢັນຕົວຕົນດ້ວຍອີເມວ/ລະຫັດຜ່ານ ທີ່ເຂົ້າລະຫັດຜ່ານດ້ວຍ bcryptjs ແລະ ກຳນົດສິດແບບ RBAC 3 ລະດັບ (ADMIN / MANAGER / EMPLOYEE)." },
    { type: "bullet", text: "ລະບົບຫຼາຍພາສາ (i18n): ຮອງຮັບ 4 ພາສາ ຄື ພາສາລາວ (lo — ຄ່າເລີ່ມຕົ້ນ), ພາສາໄທ (th), ພາສາອັງກິດ (en) ແລະ ພາສາຈີນ (zh)." },
    { type: "bullet", text: "ໄລບຣາຣີ qrcode & ຫຼັກການ Haversine GPS Geofencing: ສ້າງ QR Code ສະເພາະບຸກຄົນເທິງບັດພະນັກງານ ແລະ ຄິດໄລ່ໄລຍະຫ່າງລະຫວ່າງພິກັດ GPS ພະນັກງານກັບພິກັດຫ້ອງການເພື່ອກວດສອບລັດສະໝີ Geofence." },

    // =========================================================================
    // 2.3 DEVELOPMENT TOOLS & STEP-BY-STEP INSTALLATION
    // =========================================================================
    { type: "h2", text: "2.3 ເຄື່ອງມືທີ່ໃຊ້ໃນການພັດທະນາ ແລະ ຂັ້ນຕອນການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "ໃນການພັດທະນາ ແລະ ຕິດຕັ້ງລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ (HRMS) ມີເຄື່ອງມືຫຼັກ 3 ຢ່າງທີ່ຈຳເປັນຕ້ອງຕິດຕັ້ງລົງໃນເຄື່ອງຄອມພິວເຕີ ຄື: Visual Studio Code, Bun Runtime & Node.js ແລະ Docker Desktop ໂດຍມີລາຍລະອຽດ ແລະ ຂັ້ນຕອນການຕິດຕັ້ງດັ່ງນີ້:",
    },

    { type: "h3", text: "2.3.1 Visual Studio Code (VS Code) — ທີ່ມາ, ການຕິດຕັ້ງ ແລະ ອົງປະກອບ" },
    {
      type: "para",
      indent: true,
      text: "Visual Studio Code (VS Code) ແມ່ນໂປຣແກຣມຂຽນໂຄ້ດ (Source-Code Editor) ແບບຟຣີ ແລະ Open-Source ທີ່ພັດທະນາໂດຍບໍລິສັດ Microsoft ໃນປີ ຄ.ສ 2015. ຮອງຮັບການພັດທະນາ TypeScript, React, Next.js ແລະ Prisma ໄດ້ຢ່າງດີເຢີ່ມ.",
    },
    { type: "para", text: "1) ຂັ້ນຕອນການຕິດຕັ້ງ Visual Studio Code:", bold: true },
    { type: "numbered", prefix: "ກ.", text: "ເຂົ້າໄປທີ່ເວັບໄຊ https://code.visualstudio.com ແລ້ວກົດດາວໂຫຼດຕົວຕິດຕັ້ງສຳລັບ Windows (User Installer 64-bit)." },
    { type: "numbered", prefix: "ຂ.", text: "ເປີດໄຟລ໌ VSCodeUserSetup-x64.exe → ເລືອກ I accept the agreement → ກົດ Next." },
    { type: "numbered", prefix: "ຄ.", text: "ຕິກເລືອກ Add to PATH ແລະ Create a desktop icon → ກົດ Install ແລ້ວລໍຖ້າຈົນສຳເລັດ." },
    { type: "numbered", prefix: "ງ.", text: "ຕິດຕັ້ງສ່ວນເສີມ (Extensions) ທີ່ຈຳເປັນ ຄື: Prisma, Tailwind CSS IntelliSense ແລະ ESLint." },
    { type: "para", text: "2) ອົງປະກອບຫຼັກຂອງ VS Code ທີ່ໃຊ້ງານ:", bold: true },
    { type: "bullet", text: "Explorer Panel (ດ້ານຊ້າຍ): ສະແດງໂຄງສ້າງໂຟນເດີໂປຣເຈັກ (src/, prisma/, tests/, scripts/, docs/)." },
    { type: "bullet", text: "Code Editor (ຕົງກາງ): ພື້ນທີ່ຂຽນ ແລະ ແກ້ໄຂໂຄ້ດພ້ອມລະບົບກວດຈັບຂໍ້ຜິດພາດ TypeScript ທັນທີ." },
    { type: "bullet", text: "Integrated Terminal (ດ້ານລຸ່ມ, ກົດ Ctrl + `): ໃຊ້ລັນຄຳສັ່ງ bun, prisma ແລະ docker ໂດຍກົງພາຍໃນໂປຣແກຣມ." },

    { type: "h3", text: "2.3.2 Bun Runtime & Node.js — ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "Bun ແມ່ນ JavaScript/TypeScript Runtime, Package Manager, Bundler ແລະ Test Runner ຄວາມໄວສູງ ທີ່ພັດທະນາໂດຍ Jarred Sumner (ບໍລິສັດ Oven) ແລະ ເປີດໂຕໃນປີ ຄ.ສ 2022 ໂດຍຂຽນດ້ວຍພາສາ Zig ເຮັດໃຫ້ຕິດຕັ້ງແພັກເກັດ ແລະ ລັນໂປຣແກຣມໄດ້ໄວກວ່າເຄື່ອງມືແບບເກົ່າຫຼາຍເທົ່າ.",
    },
    { type: "para", text: "1) ຄວາມຕ້ອງການຂອງລະບົບ:", bold: true },
    { type: "bullet", text: "ລະບົບປະຕິບັດການ: Windows 10/11 (64-bit), macOS ຫຼື Linux." },
    { type: "bullet", text: "CPU: 1.6 GHz ຂຶ້ນໄປ (ແນະນຳ Core i5 ຂຶ້ນໄປ), RAM 8 GB ຂຶ້ນໄປ, ພື້ນທີ່ວ່າງ Disk 5 GB ຂຶ້ນໄປ." },
    { type: "para", text: "2) ຂັ້ນຕອນການຕິດຕັ້ງ Bun ໃນ Windows PowerShell:", bold: true },
    {
      type: "code",
      lines: [
        "# ຕິດຕັ້ງ Bun ຜ່ານ PowerShell",
        "powershell -c \"irm bun.sh/install.ps1 | iex\"",
        "# ກວດສອບເວີຊັນຫຼັງຕິດຕັ້ງສຳເລັດ",
        "bun --version",
        "# ຕິດຕັ້ງແພັກເກັດທັງໝົດຂອງໂປຣເຈັກ HRMS",
        "bun install",
      ],
    },

    { type: "h3", text: "2.3.3 Docker Desktop — ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "Docker ແມ່ນແພລດຟອມ Containerization ທີ່ພັດທະນາໂດຍບໍລິສັດ Docker Inc. ໃນປີ ຄ.ສ 2013 ໃຊ້ສຳລັບຈຳລອງ ແລະ ລັນຊອບແວ (ເຊັ່ນ ຖານຂໍ້ມູນ PostgreSQL 16) ໃນຮູບແບບ Container ທີ່ແຍກອອກຈາກລະບົບຫຼັກຢ່າງເປັນອິດສະຫຼະ ເຮັດໃຫ້ການຕິດຕັ້ງຖານຂໍ້ມູນເປັນມາດຕະຖານດຽວກັນທຸກເຄື່ອງ ແລະ ບໍ່ຂັດແຍ້ງກັບໂປຣແກຣມອື່ນ.",
    },
    { type: "para", text: "1) ຂັ້ນຕອນການຕິດຕັ້ງ Docker Desktop:", bold: true },
    { type: "numbered", prefix: "ກ.", text: "ເຂົ້າໄປທີ່ https://www.docker.com/products/docker-desktop ແລ້ວດາວໂຫຼດ Docker Desktop for Windows." },
    { type: "numbered", prefix: "ຂ.", text: "ເປີດໄຟລ໌ຕິດຕັ້ງ → ເລືອກ Use WSL 2 instead of Hyper-V → ກົດ OK ແລ້ວ Restart ເຄື່ອງຄອມພິວເຕີ." },
    { type: "numbered", prefix: "ຄ.", text: "ເປີດ Docker Desktop ໃຫ້ສະຖານະເປັນ Engine Running ແລ້ວລັນຄຳສັ່ງເປີດຖານຂໍ້ມູນຂອງໂປຣເຈັກ HRMS:" },
    {
      type: "code",
      lines: [
        "# ເປີດ Container ຖານຂໍ້ມູນ PostgreSQL 16 ສຳລັບ HRMS (ພອດ 5437)",
        "bun run db:up",
        "# ກວດສອບສະຖານະ Container (ຕ້ອງເປັນ Healthy)",
        "docker compose ps",
      ],
    },

    // =========================================================================
    // 2.4 DATABASE (POSTGRESQL + PRISMA ORM)
    // =========================================================================
    { type: "h2", text: "2.4 ຄວາມຮູ້ ແລະ ການຕິດຕັ້ງລະບົບຖານຂໍ້ມູນ PostgreSQL ແລະ Prisma ORM" },

    { type: "h3", text: "2.4.1 ທີ່ມາ, ຄວາມໝາຍ ແລະ ຈຸດເດັ່ນຂອງ PostgreSQL" },
    {
      type: "para",
      indent: true,
      text: "PostgreSQL ມີຕົ້ນກຳເນີດມາຈາກໂຄງການ POSTGRES ທີ່ມະຫາວິທະຍາໄລ California, Berkeley ໃນປີ ຄ.ສ 1986 ແລະ ພັດທະນາເປັນ PostgreSQL ໃນປີ 1996. PostgreSQL ແມ່ນລະບົບຈັດການຖານຂໍ້ມູນແບບສຳພັນ-ອັອບເຈັກ (ORDBMS / RDBMS) ແບບ Open-Source ທີ່ມີຄວາມໝັ້ນຄົງສູງ, ຮອງຮັບພາສາ SQL ມາດຕະຖານ, ຮອງຮັບຂໍ້ມູນພາສາລາວ (UTF-8) 100% ແລະ ຮອງຮັບ ACID Transaction ສຳລັບການຕັດໂຄຕ້າວັນພັກ ແລະ ການຄິດໄລ່ເງິນເດືອນ (Payroll).",
    },
    { type: "bullet", text: "ທຳງານແບບ Client-Server: ແອັບພລິເຄຊັນ Next.js (Client) ເຊື່ອມຕໍ່ຫາ PostgreSQL Server ຜ່ານ DATABASE_URL." },
    { type: "bullet", text: "ACID Compliance: ຮັບປະກັນຄວາມຖືກຕ້ອງຂອງທຸລະກຳ (ເຊັ່ນ ການອະນຸມັດລາພັກຕ້ອງປ່ຽນສະຖານະ ແລະ ຕັດໂຄຕ້າ LeaveBalance ພ້ອມກັນ; ການສ້າງ Payroll ຕ້ອງບັນທຶກ payroll_runs ແລະ payroll_items ຄົບທຸກຄົນ)." },
    { type: "bullet", text: "ຄວາມປອດໄພສູງ: ຮອງຮັບການແຍກຂໍ້ມູນແຕ່ລະອົງກອນ (Multi-Organization isolation) ຜ່ານ organizationId ແລະ ການກຳນົດສິດຖານຂໍ້ມູນ." },

    { type: "h3", text: "2.4.2 ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕັ້ງຄ່າ Prisma ORM" },
    {
      type: "para",
      indent: true,
      text: "Prisma ORM (ພັດທະນາໂດຍ Prisma Data Inc. ໃນປີ ຄ.ສ 2019) ແມ່ນເຄື່ອງມື Object-Relational Mapping (ORM) ຍຸກໃໝ່ສຳລັບ TypeScript ທີ່ຊ່ວຍເຊື່ອມຕໍ່ໂຄ້ດກັບຖານຂໍ້ມູນ PostgreSQL ໂດຍກຳນົດໂຄງສ້າງຕາຕະລາງທັງໝົດ 21 ຕາຕະລາງໄວ້ໃນໄຟລ໌ prisma/schema.prisma.",
    },
    { type: "para", text: "ຂັ້ນຕອນການສ້າງຖານຂໍ້ມູນ ແລະ ເພີ່ມຂໍ້ມູນຕົວຢ່າງ (Seed):", bold: true },
    {
      type: "code",
      lines: [
        "# 1. ກຳນົດຄ່າເຊື່ອມຕໍ່ໃນໄຟລ໌ .env",
        "DATABASE_URL=\"postgresql://postgres:postgres@localhost:5437/hrms_db?schema=public\"",
        "# 2. ສ້າງຕາຕະລາງທັງ 21 ຕາຕະລາງລົງຖານຂໍ້ມູນ PostgreSQL",
        "bun run db:push",
        "# 3. ເພີ່ມຂໍ້ມູນຕົວຢ່າງພາສາລາວ (2 ອົງກອນ, ພະນັກງານ, ວັນພັກ, ສະຫວັດດີການ, ສະແກນ, KPI)",
        "bun run db:seed",
        "# 4. ເປີດໜ້າຈໍຈັດການຖານຂໍ້ມູນແບບ GUI (Prisma Studio)",
        "bun run db:studio",
      ],
    },

    { type: "h3", text: "2.4.3 ການນຳໃຊ້ SQL, ການສຳຮອງຂໍ້ມູນ (Backup), ການກູ້ຄືນ (Restore) ແລະ Audit Logs" },
    {
      type: "para",
      indent: true,
      text: "ນອກຈາກການໃຊ້ງານຜ່ານ Prisma ORM ແລ້ວ ຜູ້ດູແລລະບົບສາມາດໃຊ້ຄຳສັ່ງ SQL ມາດຕະຖານເພື່ອກວດສອບຂໍ້ມູນ, ສຳຮອງຂໍ້ມູນ (Backup) ເກັບໄວ້ເປັນໄຟລ໌ .sql ແລະ ກູ້ຄືນ (Restore) ໄດ້ທຸກເວລາຜ່ານ Docker:",
    },
    {
      type: "code",
      lines: [
        "-- ຕົວຢ່າງຄຳສັ່ງ SQL ດຶງຂໍ້ມູນພະນັກງານທີ່ມາຊ້າໃນເດືອນປັດຈຸບັນ",
        "SELECT e.code, e.\"firstName\", a.\"workDate\", a.\"lateMinutes\"",
        "FROM attendance_records a JOIN employees e ON a.\"employeeId\" = e.id",
        "WHERE a.\"lateMinutes\" > 0 ORDER BY a.\"workDate\" DESC;",
        "",
        "# ການສຳຮອງຂໍ້ມູນ (Backup) ຖານຂໍ້ມູນ hrms_db ເປັນໄຟລ໌ SQL",
        "docker exec hrms-postgres pg_dump -U postgres hrms_db > backup_hrms.sql",
        "",
        "# ການກູ້ຄືນຂໍ້ມູນ (Restore) ຈາກໄຟລ໌ສຳຮອງ",
        "docker exec -i hrms-postgres psql -U postgres hrms_db < backup_hrms.sql",
      ],
    },
    {
      type: "para",
      indent: true,
      text: "ດ້ານການຄວບຄຸມສິດ ແລະ ຄວາມປອດໄພ: ລະບົບແບ່ງສິດຜູ້ໃຊ້ເປັນ 3 ລະດັບ ຄື ADMIN (ຜູ້ບໍລິຫານ/HR Admin — ເຂົ້າເຖິງໄດ້ທຸກໂມດູນ ແລະ ຕັ້ງຄ່ານະໂຍບາຍ), MANAGER (ຫົວໜ້າພະແນກ — ອະນຸມັດລາພັກ/OT/ສະຫວັດດີການ ແລະ ປະເມີນ KPI) ແລະ EMPLOYEE (ພະນັກງານ — ສະແກນເຂົ້າ-ອອກ, ຍື່ນຄຳຂໍ ແລະ ເບິ່ງສະລິບຂອງຕົນເອງ) ພ້ອມບັນທຶກປະຫວັດທຸກການເຄື່ອນໄຫວລົງຕາຕະລາງ audit_logs ເພື່ອໃຫ້ກວດສອບຍ້ອນຫຼັງໄດ້ຕະຫຼອດເວລາ.",
    },
  ];
}
