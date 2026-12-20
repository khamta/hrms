"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";

interface OrgRow {
  id: string;
  code: string;
  nameLo: string;
  nameEn: string;
  businessType: string | null;
  addressLo: string | null;
  phone: string | null;
  email: string | null;
  taxId: string | null;
  currency: string;
  currencySymbol: string;
  officeLat: number | null;
  officeLng: number | null;
  geofenceRadiusM: number;
  isDefault: boolean;
  isActive: boolean;
}

export default function OrganizationsPage() {
  return (
    <MasterCrud<OrgRow>
      title="ຕັ້ງຄ່າອົງກອນ / ສາຂາ (Multi-Organization)"
      subtitle="ເພີ່ມ ຫຼື ແກ້ໄຂຂໍ້ມູນອົງກອນໄດ້ຫຼາຍແຫ່ງ — ຂໍ້ມູນຊື່, ທີ່ຢູ່, ພິກັດ GPS ແລະ ສະກຸນເງິນຈະນຳໃຊ້ກັບລາຍງານ ແລະ ສະລິບເງິນເດືອນອັດຕະໂນມັດ"
      endpoint="/api/organizations"
      searchKeys={["code", "nameLo", "nameEn", "phone"]}
      fields={[
        { name: "code", label: "ລະຫັດອົງກອນ", required: true, placeholder: "ORG-003" },
        { name: "taxId", label: "ເລກປະຈຳຕົວຜູ້ເສຍພາສີ", placeholder: "LA-TAX-..." },
        { name: "nameLo", label: "ຊື່ອົງກອນ (ພາສາລາວ)", required: true, colSpan: 2 },
        { name: "nameEn", label: "ຊື່ອົງກອນ (English)", required: true, colSpan: 2 },
        { name: "businessType", label: "ປະເພດທຸລະກິດ / ຂະແໜງການ", colSpan: 2 },
        { name: "addressLo", label: "ທີ່ຢູ່ສຳນັກງານ", colSpan: 2 },
        { name: "phone", label: "ເບີໂທລະສັບ" },
        { name: "email", label: "ອີເມວ HR" },
        { name: "currency", label: "ລະຫັດສະກຸນເງິນ", defaultValue: "LAK" },
        { name: "currencySymbol", label: "ສັນຍາລັກສະກຸນເງິນ", defaultValue: "ກີບ" },
        { name: "officeLat", label: "ພິກັດ Latitude ຫ້ອງການ", type: "number", placeholder: "17.9757" },
        { name: "officeLng", label: "ພິກັດ Longitude ຫ້ອງການ", type: "number", placeholder: "102.6331" },
        { name: "geofenceRadiusM", label: "ລັດສະໝີ Geofence (ແມັດ)", type: "number", defaultValue: 300 },
        { name: "isDefault", label: "ຕັ້ງເປັນອົງກອນຫຼັກ (Default)", type: "checkbox", defaultValue: false },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        {
          header: "ຊື່ອົງກອນ",
          render: (r) => (
            <div>
              <p className="font-semibold text-slate-900">{r.nameLo}</p>
              <p className="text-xs text-slate-500">{r.nameEn}</p>
            </div>
          ),
        },
        { header: "ຕິດຕໍ່", render: (r) => <span className="text-xs">{r.phone ?? "-"} · {r.email ?? "-"}</span> },
        {
          header: "GPS / ລັດສະໝີ",
          render: (r) =>
            r.officeLat && r.officeLng ? (
              <span className="text-xs font-mono">
                {r.officeLat.toFixed(4)}, {r.officeLng.toFixed(4)} ({r.geofenceRadiusM}m)
              </span>
            ) : (
              "-"
            ),
        },
        {
          header: "ສະຖານະ",
          render: (r) => (
            <div className="flex gap-1">
              <Badge variant={r.isActive ? "success" : "default"}>{r.isActive ? "Active" : "Inactive"}</Badge>
              {r.isDefault && <Badge variant="accent">Default</Badge>}
            </div>
          ),
        },
      ]}
    />
  );
}
