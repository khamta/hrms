"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";

interface LeaveTypeRow {
  id: string;
  code: string;
  name: string;
  defaultDaysPerYear: string | number;
  isPaid: boolean;
  allowCarryOver: boolean;
  maxCarryOverDays: string | number;
  requireDocument: boolean;
  applicableGender: string;
  minAdvanceDays: number;
  isActive: boolean;
  description: string | null;
}

export default function LeaveTypesPage() {
  return (
    <MasterCrud<LeaveTypeRow>
      title="ປະເພດການລາພັກ & ໂຄຕ້າ (ຜູ້ໃຊ້ກຳນົດເອງໄດ້)"
      subtitle="ສ້າງ ຫຼື ປັບແຕ່ງປະເພດການລາພັກໄດ້ຕາມນະໂຍບາຍຂອງແຕ່ລະອົງກອນ (ເຊັ່ນ: ລາພັກປີ, ລາປ່ວຍ, ລາແຕ່ງດອງ, ລາບວດ, ລາຄອດ ฯลฯ)"
      endpoint="/api/leave-types"
      searchKeys={["code", "name", "description"]}
      fields={[
        { name: "code", label: "ລະຫັດປະເພດການລາ", required: true, placeholder: "LV-MARRIAGE" },
        { name: "name", label: "ຊື່ປະເພດການລາພັກ", required: true, placeholder: "ລາແຕ່ງດອງ (Marriage Leave)" },
        { name: "defaultDaysPerYear", label: "ໂຄຕ້າວັນພັກ/ປີ (ວັນ)", type: "number", required: true, defaultValue: 15 },
        { name: "maxCarryOverDays", label: "ສະສົມຂ້າມປີສູງສຸດ (ວັນ)", type: "number", defaultValue: 0 },
        {
          name: "applicableGender",
          label: "ສິດຕາມເພດ",
          type: "select",
          defaultValue: "ALL",
          options: [
            { value: "ALL", label: "ທຸກເພດ (ALL)" },
            { value: "MALE", label: "ສະເພາະຊາຍ (MALE)" },
            { value: "FEMALE", label: "ສະເພາະຍິງ (FEMALE)" },
          ],
        },
        { name: "minAdvanceDays", label: "ຕ້ອງຂໍລ່ວງໜ້າຢ່າງໜ້ອຍ (ວັນ)", type: "number", defaultValue: 0 },
        { name: "isPaid", label: "ໄດ້ຮັບເງິນເດືອນປົກກະຕິ (Paid Leave)", type: "checkbox", defaultValue: true },
        { name: "allowCarryOver", label: "ອະນຸຍາດສະສົມວັນພັກຂ້າມປີ", type: "checkbox", defaultValue: false },
        { name: "requireDocument", label: "ຕ້ອງແນບໃບຢັ້ງຢືນ/ຫຼັກຖານ", type: "checkbox", defaultValue: false },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
        { name: "description", label: "ເງື່ອນໄຂ / ລາຍລະອຽດເພີ່ມເຕີມ", type: "textarea", colSpan: 2 },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        { header: "ຊື່ປະເພດການລາ", render: (r) => <span className="font-semibold">{r.name}</span> },
        { header: "ໂຄຕ້າ/ປີ", render: (r) => <span className="font-bold text-[#1E3A8A]">{Number(r.defaultDaysPerYear)} ວັນ</span> },
        {
          header: "ເງື່ອນໄຂ",
          render: (r) => (
            <div className="flex flex-wrap gap-1">
              <Badge variant={r.isPaid ? "success" : "warning"}>{r.isPaid ? "ຮັບເງິນເດືອນ" : "ບໍ່ຮັບເງິນເດືອນ"}</Badge>
              {r.allowCarryOver && <Badge variant="info">ສະສົມ {Number(r.maxCarryOverDays)}d</Badge>}
              {r.requireDocument && <Badge variant="accent">ຕ້ອງແນບເອກະສານ</Badge>}
            </div>
          ),
        },
        { header: "ສະຖານະ", render: (r) => <Badge variant={r.isActive ? "success" : "default"}>{r.isActive ? "ໃຊ້ງານ" : "ປິດ"}</Badge> },
      ]}
    />
  );
}
