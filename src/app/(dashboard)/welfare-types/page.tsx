"use client";

import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/format";

interface WelfareTypeRow {
  id: string;
  code: string;
  name: string;
  category: string;
  calcMode: string;
  defaultAmount: string | number;
  maxAnnualLimit: string | number;
  eligibilityMonths: number;
  includeInPayroll: boolean;
  isDeduction: boolean;
  requireReceipt: boolean;
  isActive: boolean;
  description: string | null;
}

export default function WelfareTypesPage() {
  return (
    <MasterCrud<WelfareTypeRow>
      title="ປະເພດສະຫວັດດີການ (ຜູ້ໃຊ້ກຳນົດເອງໄດ້)"
      subtitle="ກຳນົດປະເພດສະຫວັດດີການໄດ້ຢ່າງອິດສະຫຼະ: ປະກັນສັງຄົມ, ຄ່າອາຫານ/ເດີນທາງ, ຄ່າປິ່ນປົວ, ໂບນັດ, ກອງທຶນ/ກູ້ຢືມ, ທຶນການສຶກສາ ຫຼື ສະຫວັດດີການອື່ນໆ"
      endpoint="/api/welfare-types"
      searchKeys={["code", "name", "category"]}
      fields={[
        { name: "code", label: "ລະຫັດສະຫວັດດີການ", required: true, placeholder: "WF-EDU" },
        { name: "name", label: "ຊື່ສະຫວັດດີການ", required: true, placeholder: "ທຶນການສຶກສາບຸດ" },
        {
          name: "category",
          label: "ໝວດໝູ່ສະຫວັດດີການ",
          type: "select",
          defaultValue: "ALLOWANCE",
          options: [
            { value: "ALLOWANCE", label: "ເງິນອຸດໜູນ (ອາຫານ/ເດີນທາງ/ທີ່ພັກ)" },
            { value: "SSO", label: "ປະກັນສັງຄົມ (SSO)" },
            { value: "MEDICAL", label: "ຄ່າປິ່ນປົວພະຍາບານ (Medical)" },
            { value: "BONUS", label: "ໂບນັດ / ຄ່າດຸໝັ່ນ (Bonus)" },
            { value: "LOAN_FUND", label: "ກອງທຶນ / ກູ້ຢືມພະນັກງານ" },
            { value: "EDUCATION", label: "ການສຶກສາ / ຝຶກອົບຮົມ" },
            { value: "CUSTOM", label: "ອື່ນໆຕາມຜູ້ໃຊ້ກຳນົດ (Custom)" },
          ],
        },
        {
          name: "calcMode",
          label: "ຮູບແບບການຄິດໄລ່",
          type: "select",
          defaultValue: "FIXED_MONTHLY",
          options: [
            { value: "FIXED_MONTHLY", label: "ຈ່າຍຄົງທີ່ປະຈຳເດືອນ (Fixed Monthly)" },
            { value: "PERCENT_SALARY", label: "ຄິດເປັນ % ຂອງເງິນເດືອນ (% Salary)" },
            { value: "PER_DAY_WORKED", label: "ຄິດຕາມວັນເຮັດວຽກຈິງ (Per Day)" },
            { value: "CLAIM_BASED", label: "ຍື່ນຂໍເບີກຕາມໃບບິນ/ສິດ (Claim Based)" },
          ],
        },
        { name: "defaultAmount", label: "ມູນຄ່າເລີ່ມຕົ້ນ (ກີບ ຫຼື %)", type: "number", defaultValue: 0 },
        { name: "maxAnnualLimit", label: "ວົງເງິນສູງສຸດຕໍ່ປີ (0 = ບໍ່ຈຳກັດ)", type: "number", defaultValue: 0 },
        { name: "eligibilityMonths", label: "ອາຍຸງານຂັ້ນຕ່ຳ (ເດືອນ)", type: "number", defaultValue: 0 },
        { name: "includeInPayroll", label: "ລວມຄິດໄລ່ໃນ Payroll ອັດຕະໂນມັດ", type: "checkbox", defaultValue: true },
        { name: "isDeduction", label: "ເປັນລາຍການຫັກ (ເຊັ່ນ: ປະກັນສັງຄົມ/ກູ້ຢືມ)", type: "checkbox", defaultValue: false },
        { name: "requireReceipt", label: "ຕ້ອງແນບໃບບິນ/ຫຼັກຖານເມື່ອຂໍເບີກ", type: "checkbox", defaultValue: false },
        { name: "isActive", label: "ເປີດໃຊ້ງານ", type: "checkbox", defaultValue: true },
        { name: "description", label: "ລາຍລະອຽດນະໂຍບາຍ", type: "textarea", colSpan: 2 },
      ]}
      columns={[
        { header: "ລະຫັດ", render: (r) => <span className="font-mono font-semibold text-[#1E3A8A]">{r.code}</span> },
        {
          header: "ຊື່ສະຫວັດດີການ",
          render: (r) => (
            <div>
              <p className="font-semibold text-slate-900">{r.name}</p>
              <p className="text-xs text-slate-500">{r.category} · {r.calcMode}</p>
            </div>
          ),
        },
        {
          header: "ອັດຕາ / ວົງເງິນ",
          render: (r) => (
            <div className="text-xs">
              <p className="font-semibold">
                {r.calcMode === "PERCENT_SALARY"
                  ? `${Number(r.defaultAmount)}% ຂອງເງິນເດືອນ`
                  : r.calcMode === "CLAIM_BASED"
                    ? "ຕາມການຂໍເບີກ"
                    : formatCurrency(r.defaultAmount)}
              </p>
              {Number(r.maxAnnualLimit) > 0 && (
                <p className="text-slate-500">ສູງສຸດ/ປີ: {formatCurrency(r.maxAnnualLimit)}</p>
              )}
            </div>
          ),
        },
        {
          header: "ປະເພດ",
          render: (r) => (
            <div className="flex flex-wrap gap-1">
              <Badge variant={r.isDeduction ? "danger" : "success"}>
                {r.isDeduction ? "ລາຍການຫັກ (-)" : "ລາຍຮັບ/ສິດ (+)"}
              </Badge>
              {r.includeInPayroll && <Badge variant="info">Payroll</Badge>}
            </div>
          ),
        },
        { header: "ສະຖານະ", render: (r) => <Badge variant={r.isActive ? "success" : "default"}>{r.isActive ? "ໃຊ້ງານ" : "ປິດ"}</Badge> },
      ]}
    />
  );
}
