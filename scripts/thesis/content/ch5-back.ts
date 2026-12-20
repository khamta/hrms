import type { BriefData, DocBlock } from "../types";

export function buildChapter5(brief: BriefData): DocBlock[] {
  return [
    { type: "chapter", no: "ບົດທີ 5", title: "ສະຫຼຸບ" },
    { type: "h2", text: "5.1 ສະຫຼຸບຜົນການພັດທະນາລະບົບ" },
    {
      type: "para",
      indent: true,
      text: `ການພັດທະນາ ${brief.project.title_lo} (${brief.project.title_en}) ສຳເລັດຕາມຈຸດປະສົງ ແລະ ຂອບເຂດທີ່ກຳນົດໄວ້ທຸກປະການ. ລະບົບສາມາດນຳໃຊ້ໄດ້ກັບຫຼາຍອົງກອນ/ສາຂາ (Multi-Organization), ຮອງຮັບການສະແກນເຂົ້າ-ອອກ 4 ຮູບແບບ, ກຳນົດປະເພດວັນພັກ ແລະ ສະຫວັດດີການໄດ້ເອງຕາມນະໂຍບາຍອົງກອນ, ຄິດໄລ່ເງິນເດືອນ (Payroll) ພາຍໃນ ACID Transaction, ປະເມີນ KPI/ຝຶກອົບຮົມ ແລະ ພິມລາຍງານ A4, ບັດ QR Code ແລະ ໃບສະລິບ Payslip ໄດ້ຢ່າງຖືກຕ້ອງແມ່ນຍຳ.`,
    },
    {
      type: "para",
      indent: true,
      text: "ຜົນການກວດສອບຄຸນນະພາບ (QA Gate) ຢືນຢັນວ່າລະບົບຜ່ານ TypeScript Typecheck (0 errors), ຊຸດ Unit Tests ຄົບ 6/6 ກໍລະນີ (20 assertions) ແລະ Production Build ທັງ 42 Routes ໂດຍບໍ່ມີຂໍ້ຜິດພາດ.",
    },

    { type: "h2", text: "5.2 ຈຸດດີຂອງລະບົບ" },
    { type: "bullet", text: "ສະຖາປັດຕະຍະກຳ Multi-Organization: ສາມາດນຳໄປໃຊ້ກັບຫຼາຍບໍລິສັດ/ສາຂາ ໂດຍສະຫຼັບອົງກອນໄດ້ທັນທີ ແລະ ປັບແຕ່ງຫົວລາຍງານ A4 ອັດຕະໂນມັດ." },
    { type: "bullet", text: "ຍືດຫຍຸ່ນສູງ (User-Customizable Policies): ຜູ້ໃຊ້ສາມາດເພີ່ມ-ແກ້ໄຂປະເພດການລາພັກ, ໂຄຕ້າວັນພັກ ແລະ ປະເພດສະຫວັດດີການໄດ້ເອງໂດຍບໍ່ຕ້ອງແກ້ໂຄ້ດ." },
    { type: "bullet", text: "ສະແກນເຂົ້າ-ອອກຄົບ 4 ຮູບແບບ: ທັງ QR/Barcode, GPS Geofence + ຖ່າຍຮູບ, ໜ້າຈໍ Kiosk PIN ແຍກເຕັມຈໍ ແລະ ນຳເຂົ້າ CSV ຈາກເຄື່ອງສະແກນ." },
    { type: "bullet", text: "ຄວາມປອດໄພ ແລະ ຖືກຕ້ອງ: ໃຊ້ bcrypt, Auth.js v5 RBAC 3 ລະດັບ, Prisma ACID Transactions, Audit Logs ແລະ ຮອງຮັບ 4 ພາສາ (lo, th, en, zh)." },

    { type: "h2", text: "5.3 ຂໍ້ຈຳກັດ / ຈຸດອ່ອນ" },
    { type: "bullet", text: "ການໃຊ້ງານ GPS ແລະ ກ້ອງຖ່າຍຮູບຜ່ານມືຖືຈຳເປັນຕ້ອງເປີດໃຊ້ຜ່ານ HTTPS ເມື່ອ Deploy ຂຶ້ນ Server ຈິງ." },
    { type: "bullet", text: "ຍັງບໍ່ທັນເຊື່ອມຕໍ່ແບບ Real-time ໂດຍກົງຜ່ານ SDK/WebSocket ກັບເຄື່ອງສະແກນລາຍນິ້ວມືຍີ່ຫໍ້ສະເພາະ (ປັດຈຸບັນຮອງຮັບຜ່ານ CSV Import)." },

    { type: "h2", text: "5.4 ແນວທາງການພັດທະນາໃນອະນາຄົດ" },
    { type: "bullet", text: "ພັດທະນາ Mobile App (Flutter/React Native) ສຳລັບພະນັກງານເພື່ອຮັບ Push Notification ເມື່ອຄຳຂໍລາພັກ/OT/Payslip ໄດ້ຮັບອະນຸມັດ." },
    { type: "bullet", text: "ເຊື່ອມຕໍ່ລະບົບໂອນເງິນເດືອນອັດຕະໂນມັດຜ່ານ Bank Payroll File Export (BCEL/LDB/JDB) ແລະ ລະບົບແຈ້ງເຕືອນ WhatsApp/Telegram." },
    { type: "bullet", text: "ເພີ່ມລະບົບ Face Recognition AI ໃນໜ້າຈໍ Kiosk ແລະ ການສັນຫາບຸກຄະລາກອນ (Recruitment / ATS)." },
  ];
}
