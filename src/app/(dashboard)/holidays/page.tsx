"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";
import { formatDate } from "@/lib/format";

interface HolidayRow {
  id: string;
  code: string;
  name: string;
  holidayDate: string;
  year: number;
  isPaid: boolean;
  isRecurring: boolean;
  description: string | null;
}

export default function HolidaysPage() {
  return (
    <MasterCrud<HolidayRow>
      title="ປະຕິທິນວັນພັກລັດຖະການ & ວັນພັກອົງກອນ (Holidays)"
      subtitle="ລະບົບຈະຫັກວັນພັກເຫຼົ່ານີ້ອອກຈາກການຄິດໄລ່ວັນລາພັກ ແລະ ນຳໃຊ້ອັດຕາ OT ວັນພັກອັດຕະໂນມັດ"
      endpoint="/api/holidays"
      searchKeys={["code", "name"]}
      transformForEdit={(row) => ({
        ...row,
        holidayDate: row.holidayDate ? String(row.holidayDate).slice(0, 10) : "",
      })}
      fields={[
        { name: "code", label: "ລະຫັດວັນພັກ", required: true, placeholder: "HOL-01" },
        { name: "name", label: "ຊື່ວັນພັກ", required: true },
        { name: "holidayDate", label: "ວັນທີ", type: "date", required: true },
        { name: "isPaid", label: "ວັນພັກທີ່ໄດ້ຮັບຄ່າຈ້າງ", type: "checkbox", defaultValue: true },
        { name: "isRecurring", label: "ວັນພັກປະຈຳທຸກປີ", type: "checkbox", defaultValue: true },
        { name: "description", label: "ໝາຍເຫດ", type: "textarea", colSpan: 2 },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        { header: "ຊື່ວັນພັກ", render: (r) => <span className="font-semibold">{r.name}</span> },
        { header: "ວັນທີ", render: (r) => <span className="font-mono text-xs font-semibold text-[#D97706]">{formatDate(r.holidayDate)}</span> },
        { header: "ປີ", render: (r) => <span className="text-xs">{r.year}</span> },
        {
          header: "ປະເພດ",
          render: (r) => (
            <div className="flex gap-1">
              <Badge variant={r.isPaid ? "success" : "default"}>{r.isPaid ? "Paid Holiday" : "Unpaid"}</Badge>
              {r.isRecurring && <Badge variant="info">ທຸກປີ</Badge>}
            </div>
          ),
        },
      ]}
    />
  );
}
