"use client";

import { useEffect, useState } from "react";
import { withBasePath } from "@/config/base-path";
import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";

interface CatalogRow {
  id: string;
  code: string;
  name: string;
  catalogType: string;
  departmentId: string | null;
  department?: { name: string } | null;
  weightPercent: string | number;
  maxScore: string | number;
  durationHours: number;
  description: string | null;
  isActive: boolean;
}

export default function KpiCatalogPage() {
  const [depts, setDepts] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetch(withBasePath("/api/departments"))
      .then((r) => r.json())
      .then((j) => setDepts(j.data ?? []));
  }, []);

  return (
    <MasterCrud<CatalogRow>
      title="ເກນປະເມີນຜົນງານ (KPI) & ຫຼັກສູດຝຶກອົບຮົມ"
      subtitle="ກຳນົດຫົວຂໍ້ປະເມີນ KPI (ພ້ອມນ້ຳໜັກ %) ແລະ ຫຼັກສູດຝຶກອົບຮົມຂອງອົງກອນ"
      endpoint="/api/kpi-catalog"
      searchKeys={["code", "name", "catalogType"]}
      fields={[
        { name: "code", label: "ລະຫັດ", required: true, placeholder: "KPI-05 ຫຼື TRN-03" },
        {
          name: "catalogType",
          label: "ປະເພດລາຍການ",
          type: "select",
          required: true,
          defaultValue: "KPI",
          options: [
            { value: "KPI", label: "ເກນປະເມີນຜົນງານ (KPI)" },
            { value: "TRAINING", label: "ຫຼັກສູດຝຶກອົບຮົມ (Training)" },
          ],
        },
        { name: "name", label: "ຊື່ເກນ KPI / ຫຼັກສູດ", required: true, colSpan: 2 },
        {
          name: "departmentId",
          label: "ສະເພາະພະແນກ (ວ່າງໄວ້ = ທຸກພະແນກ)",
          type: "select",
          options: depts.map((d) => ({ value: d.id, label: d.name })),
        },
        { name: "weightPercent", label: "ນ້ຳໜັກ KPI (%)", type: "number", defaultValue: 20 },
        { name: "maxScore", label: "ຄະແນນເຕັມ", type: "number", defaultValue: 100 },
        { name: "durationHours", label: "ຈຳນວນຊົ່ວໂມງຝຶກອົບຮົມ", type: "number", defaultValue: 8 },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
        { name: "description", label: "ລາຍລະອຽດ", type: "textarea", colSpan: 2 },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        {
          header: "ປະເພດ",
          render: (r) => <Badge variant={r.catalogType === "KPI" ? "info" : "accent"}>{r.catalogType}</Badge>,
        },
        { header: "ຊື່ລາຍການ", render: (r) => <span className="font-semibold">{r.name}</span> },
        {
          header: "ນ້ຳໜັກ / ຊົ່ວໂມງ",
          render: (r) =>
            r.catalogType === "KPI" ? (
              <span className="text-xs font-semibold">ນ້ຳໜັກ {Number(r.weightPercent)}% (ເຕັມ {Number(r.maxScore)})</span>
            ) : (
              <span className="text-xs">{r.durationHours} ຊົ່ວໂມງ</span>
            ),
        },
        { header: "ພະແນກ", render: (r) => <span className="text-xs">{r.department?.name ?? "ທຸກພະແນກ"}</span> },
      ]}
    />
  );
}
