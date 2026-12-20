"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";

interface ShiftRow {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  lateGraceMinutes: number;
  earlyLeaveMinutes: number;
  otMultiplier: string | number;
  workDays: string;
  officeLat: number | null;
  officeLng: number | null;
  geofenceRadiusM: number;
  isActive: boolean;
}

export default function WorkShiftsPage() {
  return (
    <MasterCrud<ShiftRow>
      title="ຈັດການກະເຮັດວຽກ & Geofence (Work Shifts)"
      subtitle="ກຳນົດເວລາເຂົ້າ-ອອກ, ເວລາຜ່ອນຜັນມາຊ້າ, ອັດຕາ OT ແລະ ພິກັດ GPS ຂອງສະຖານທີ່ເຮັດວຽກ"
      endpoint="/api/work-shifts"
      searchKeys={["code", "name", "startTime", "endTime"]}
      fields={[
        { name: "code", label: "ລະຫັດກະ", required: true, placeholder: "SHF-01" },
        { name: "name", label: "ຊື່ກະເຮັດວຽກ", required: true },
        { name: "startTime", label: "ເວລາເຂົ້າວຽກ (HH:MM)", type: "time", required: true, defaultValue: "08:00" },
        { name: "endTime", label: "ເວລາເລີກວຽກ (HH:MM)", type: "time", required: true, defaultValue: "17:00" },
        { name: "breakMinutes", label: "ເວລາພັກທ່ຽງ (ນາທີ)", type: "number", defaultValue: 60 },
        { name: "lateGraceMinutes", label: "ຜ່ອນຜັນມາຊ້າ (ນາທີ)", type: "number", defaultValue: 15 },
        { name: "earlyLeaveMinutes", label: "ຜ່ອນຜັນກັບກ່ອນ (ນາທີ)", type: "number", defaultValue: 15 },
        { name: "otMultiplier", label: "ອັດຕາຄູນ OT ປົກກະຕິ", type: "number", defaultValue: 1.5 },
        { name: "workDays", label: "ວັນເຮັດວຽກ (1=ຈັນ..7=ອາທິດ)", defaultValue: "1,2,3,4,5" },
        { name: "geofenceRadiusM", label: "ລັດສະໝີ GPS (ແມັດ)", type: "number", defaultValue: 500 },
        { name: "officeLat", label: "Latitude ຈຸດເຊັກອິນ", type: "number", placeholder: "17.9757" },
        { name: "officeLng", label: "Longitude ຈຸດເຊັກອິນ", type: "number", placeholder: "102.6331" },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        { header: "ຊື່ກະເຮັດວຽກ", render: (r) => <span className="font-semibold">{r.name}</span> },
        { header: "ເວລາ", render: (r) => <span className="font-mono text-xs">{r.startTime} — {r.endTime} (ພັກ {r.breakMinutes}m)</span> },
        { header: "ຜ່ອນຜັນຊ້າ", render: (r) => <span className="text-xs">{r.lateGraceMinutes} ນາທີ · OT x{Number(r.otMultiplier)}</span> },
        { header: "ວັນເຮັດວຽກ", render: (r) => <span className="font-mono text-xs">{r.workDays}</span> },
        { header: "ສະຖານະ", render: (r) => <Badge variant={r.isActive ? "success" : "default"}>{r.isActive ? "ໃຊ້ງານ" : "ປິດ"}</Badge> },
      ]}
    />
  );
}
