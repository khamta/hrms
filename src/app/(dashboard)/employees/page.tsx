"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IdCard } from "lucide-react";
import { MasterCrud } from "@/components/crud/master-crud";
import { Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatCurrency, formatDate } from "@/lib/format";

interface EmpRow {
  id: string;
  code: string;
  qrToken: string;
  kioskPin: string;
  firstName: string;
  lastName: string;
  gender: string;
  phone: string;
  email: string | null;
  address: string | null;
  nationalId: string | null;
  departmentId: string;
  positionId: string;
  shiftId: string;
  department?: { name: string };
  position?: { name: string };
  shift?: { name: string };
  hireDate: string;
  contractType: string;
  contractStartDate: string | null;
  contractEndDate: string | null;
  baseSalary: string | number;
  bankName: string | null;
  bankAccount: string | null;
  status: string;
}

export default function EmployeesPage() {
  const [depts, setDepts] = useState<Array<{ id: string; name: string }>>([]);
  const [positions, setPositions] = useState<Array<{ id: string; name: string }>>([]);
  const [shifts, setShifts] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    Promise.all([
      fetch(withBasePath("/api/departments")).then((r) => r.json()),
      fetch(withBasePath("/api/positions")).then((r) => r.json()),
      fetch(withBasePath("/api/work-shifts")).then((r) => r.json()),
    ]).then(([d, p, s]) => {
      setDepts(d.data ?? []);
      setPositions(p.data ?? []);
      setShifts(s.data ?? []);
    });
  }, []);

  return (
    <MasterCrud<EmpRow>
      title="ຈັດການຂໍ້ມູນພະນັກງານ, ບັດ QR/PIN & ສັນຍາຈ້າງ"
      subtitle="ເພີ່ມພະນັກງານໃໝ່ຈະສ້າງລະຫັດ QR Token ແລະ ໂຄຕ້າວັນພັກປະຈຳປີໃຫ້ອັດຕະໂນມັດ"
      endpoint="/api/employees"
      searchKeys={["code", "firstName", "lastName", "phone", "qrToken"]}
      extraHeaderActions={
        <Link
          href="/reports/id-cards"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#1E3A8A] bg-[#EFF6FF] px-3 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-100"
        >
          <IdCard className="h-4 w-4" />
          ພິມບັດ QR Code ພະນັກງານ
        </Link>
      }
      transformForEdit={(row) => ({
        ...row,
        hireDate: row.hireDate ? String(row.hireDate).slice(0, 10) : "",
        contractStartDate: row.contractStartDate ? String(row.contractStartDate).slice(0, 10) : "",
        contractEndDate: row.contractEndDate ? String(row.contractEndDate).slice(0, 10) : "",
      })}
      fields={[
        { name: "code", label: "ລະຫັດພະນັກງານ", required: true, placeholder: "EMP-007" },
        { name: "kioskPin", label: "ລະຫັດ PIN ສຳລັບ Kiosk (4-6 ຫຼັກ)", required: true, placeholder: "4-6 ຫຼັກ" },
        { name: "firstName", label: "ຊື່", required: true },
        { name: "lastName", label: "ນາມສະກຸນ", required: true },
        {
          name: "gender",
          label: "ເພດ",
          type: "select",
          defaultValue: "MALE",
          options: [
            { value: "MALE", label: "ຊາຍ (Male)" },
            { value: "FEMALE", label: "ຍິງ (Female)" },
            { value: "OTHER", label: "ອື່ນໆ" },
          ],
        },
        { name: "phone", label: "ເບີໂທລະສັບ", required: true },
        { name: "email", label: "ອີເມວ" },
        { name: "nationalId", label: "ເລກບັດປະຈຳຕົວ" },
        {
          name: "departmentId",
          label: "ພະແນກ",
          type: "select",
          required: true,
          options: depts.map((d) => ({ value: d.id, label: d.name })),
        },
        {
          name: "positionId",
          label: "ຕຳແໜ່ງ",
          type: "select",
          required: true,
          options: positions.map((p) => ({ value: p.id, label: p.name })),
        },
        {
          name: "shiftId",
          label: "ກະເຮັດວຽກ",
          type: "select",
          required: true,
          options: shifts.map((s) => ({ value: s.id, label: s.name })),
        },
        { name: "baseSalary", label: "ເງິນເດືອນພື້ນຖານ", type: "number", required: true, placeholder: "0" },
        { name: "hireDate", label: "ວັນທີເລີ່ມວຽກ", type: "date" },
        {
          name: "contractType",
          label: "ປະເພດສັນຍາຈ້າງ",
          type: "select",
          defaultValue: "PERMANENT",
          options: [
            { value: "PERMANENT", label: "ສັນຍາປະຈຳ (Permanent)" },
            { value: "FIXED_TERM", label: "ສັນຍາມີກຳນົດເວລາ (Fixed Term)" },
            { value: "PROBATION", label: "ທົດລອງງານ (Probation)" },
            { value: "PART_TIME", label: "ພາດທາມ (Part-time)" },
          ],
        },
        { name: "contractStartDate", label: "ວັນເລີ່ມສັນຍາ", type: "date" },
        { name: "contractEndDate", label: "ວັນໝົດສັນຍາ", type: "date" },
        { name: "bankName", label: "ທະນາຄານ (ເຊັ່ນ BCEL)" },
        { name: "bankAccount", label: "ເລກບັນຊີທະນາຄານ" },
        {
          name: "status",
          label: "ສະຖານະພະນັກງານ",
          type: "select",
          defaultValue: "ACTIVE",
          options: [
            { value: "ACTIVE", label: "ເຮັດວຽກປົກກະຕິ (Active)" },
            { value: "ON_LEAVE", label: "ພັກວຽກຊົ່ວຄາວ (On Leave)" },
            { value: "SUSPENDED", label: "ພັກງານ (Suspended)" },
            { value: "RESIGNED", label: "ລາອອກແລ້ວ (Resigned)" },
          ],
        },
        { name: "address", label: "ທີ່ຢູ່ປັດຈຸບັນ", colSpan: 2 },
      ]}
      columns={[
        {
          header: "ລະຫັດ / QR",
          render: (r) => (
            <div>
              <p className="font-mono font-bold text-[#1E3A8A]">{r.code}</p>
              <p className="font-mono text-[10px] text-slate-500">{r.qrToken}</p>
            </div>
          ),
        },
        {
          header: "ຊື່-ນາມສະກຸນ",
          render: (r) => (
            <div>
              <p className="font-semibold text-slate-900">{r.firstName} {r.lastName}</p>
              <p className="text-xs text-slate-500">{r.phone}</p>
            </div>
          ),
        },
        {
          header: "ພະແນກ / ຕຳແໜ່ງ",
          render: (r) => (
            <div className="text-xs">
              <p className="font-medium text-slate-800">{r.department?.name ?? "-"}</p>
              <p className="text-slate-500">{r.position?.name ?? "-"}</p>
            </div>
          ),
        },
        {
          header: "ສັນຍາຈ້າງ",
          render: (r) => (
            <div className="text-xs">
              <Badge variant="info">{r.contractType}</Badge>
              {r.contractEndDate && (
                <p className="mt-0.5 text-[11px] text-slate-500">ໝົດ: {formatDate(r.contractEndDate)}</p>
              )}
            </div>
          ),
        },
        { header: "ເງິນເດືອນພື້ນຖານ", render: (r) => <span className="font-semibold text-xs">{formatCurrency(r.baseSalary)}</span> },
        {
          header: "ສະຖານະ",
          render: (r) => (
            <Badge variant={r.status === "ACTIVE" ? "success" : r.status === "RESIGNED" ? "danger" : "warning"}>
              {r.status}
            </Badge>
          ),
        },
      ]}
    />
  );
}
