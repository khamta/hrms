"use client";

import { useEffect, useState } from "react";
import { withBasePath } from "@/config/base-path";
import { MasterCrud } from "@/components/crud/master-crud";
import { formatCurrency } from "@/lib/format";

interface PosRow {
  id: string;
  code: string;
  name: string;
  departmentId: string | null;
  department?: { id: string; name: string } | null;
  level: string | null;
  minSalary: string | number;
  maxSalary: string | number;
  description: string | null;
}

export default function PositionsPage() {
  const [depts, setDepts] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetch(withBasePath("/api/departments"))
      .then((r) => r.json())
      .then((j) => setDepts(j.data ?? []));
  }, []);

  return (
    <MasterCrud<PosRow>
      title="ຈັດການຂໍ້ມູນຕຳແໜ່ງງານ (Positions)"
      subtitle="ກຳນົດຕຳແໜ່ງ, ລະດັບຊັ້ນ ແລະ ຊ່ວງເງິນເດືອນພື້ນຖານ"
      endpoint="/api/positions"
      searchKeys={["code", "name", "level"]}
      fields={[
        { name: "code", label: "ລະຫັດຕຳແໜ່ງ", required: true, placeholder: "POS-01" },
        { name: "name", label: "ຊື່ຕຳແໜ່ງ", required: true },
        {
          name: "departmentId",
          label: "ສັງກັດພະແນກ",
          type: "select",
          options: depts.map((d) => ({ value: d.id, label: d.name })),
        },
        { name: "level", label: "ລະດັບ (ເຊັ່ນ S1, M1)", placeholder: "S1" },
        { name: "minSalary", label: "ເງິນເດືອນຕ່ຳສຸດ", type: "number", placeholder: "0" },
        { name: "maxSalary", label: "ເງິນເດືອນສູງສຸດ", type: "number", placeholder: "0" },
        { name: "description", label: "ລາຍລະອຽດໜ້າວຽກ", type: "textarea", colSpan: 2 },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        { header: "ຊື່ຕຳແໜ່ງ", render: (r) => <span className="font-semibold">{r.name}</span> },
        { header: "ພະແນກ", render: (r) => <span className="text-xs">{r.department?.name ?? "-"}</span> },
        { header: "ລະດັບ", render: (r) => <span className="text-xs font-mono">{r.level ?? "-"}</span> },
        {
          header: "ຊ່ວງເງິນເດືອນ",
          render: (r) => (
            <span className="text-xs">
              {formatCurrency(r.minSalary)} — {formatCurrency(r.maxSalary)}
            </span>
          ),
        },
      ]}
    />
  );
}
