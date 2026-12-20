"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";

interface DeptRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  _count?: { employees: number; positions: number };
}

export default function DepartmentsPage() {
  return (
    <MasterCrud<DeptRow>
      title="ຈັດການຂໍ້ມູນພະແນກ (Departments)"
      subtitle="ໂຄງສ້າງພະແນກພາຍໃນອົງກອນປັດຈຸບັນ"
      endpoint="/api/departments"
      searchKeys={["code", "name", "description"]}
      fields={[
        { name: "code", label: "ລະຫັດພະແນກ", required: true, placeholder: "DEP-01" },
        { name: "name", label: "ຊື່ພະແນກ", required: true },
        { name: "description", label: "ລາຍລະອຽດ / ພາລະບົດບາດ", type: "textarea", colSpan: 2 },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        { header: "ຊື່ພະແນກ", render: (r) => <span className="font-semibold">{r.name}</span> },
        { header: "ພະນັກງານ / ຕຳແໜ່ງ", render: (r) => <span className="text-xs">{r._count?.employees ?? 0} ຄົນ / {r._count?.positions ?? 0} ຕຳແໜ່ງ</span> },
        { header: "ລາຍລະອຽດ", render: (r) => <span className="text-xs text-slate-600">{r.description ?? "-"}</span> },
        { header: "ສະຖານະ", render: (r) => <Badge variant={r.isActive ? "success" : "default"}>{r.isActive ? "ໃຊ້ງານ" : "ປິດ"}</Badge> },
      ]}
    />
  );
}
