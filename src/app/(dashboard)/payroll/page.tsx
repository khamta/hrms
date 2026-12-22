"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Wallet, Plus, Printer, CheckCircle2 } from "lucide-react";
import { Button, Card, Input, Label, Modal, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatCurrency } from "@/lib/format";

interface PayrollItemRow {
  id: string;
  baseSalary: string | number;
  workedDays: number;
  lateMinutes: number;
  otHours: string | number;
  otAmount: string | number;
  welfareAllowance: string | number;
  welfareClaims: string | number;
  bonusAmount: string | number;
  lateDeduction: string | number;
  unpaidLeaveDeduction: string | number;
  ssoDeduction: string | number;
  taxDeduction: string | number;
  grossSalary: string | number;
  totalDeductions: string | number;
  netSalary: string | number;
  employee: { code: string; firstName: string; lastName: string; department: { name: string } };
}

interface PayrollRunRow {
  id: string;
  runNo: string;
  year: number;
  month: number;
  status: string;
  totalGross: string | number;
  totalDeductions: string | number;
  totalNet: string | number;
  employeeCount: number;
  items: PayrollItemRow[];
}

export default function PayrollPage() {
  const [runs, setRuns] = useState<PayrollRunRow[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("ກີບ");
  const [selectedRunId, setSelectedRunId] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    const res = await fetch(withBasePath("/api/payroll"));
    const j = await res.json();
    const list: PayrollRunRow[] = j.data ?? [];
    setRuns(list);
    if (j.currencySymbol) setCurrencySymbol(j.currencySymbol);
    if (list[0]) {
      setSelectedRunId((prev) => prev || list[0].id);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeRun = runs.find((r) => r.id === selectedRunId) ?? runs[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(withBasePath("/api/payroll"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year, month, note }),
      });
      const j = await res.json();
      if (!res.ok) {
        alert(j.error ?? "ສ້າງຮອບເງິນເດືອນບໍ່ສຳເລັດ");
        return;
      }
      setOpen(false);
      await loadData();
      setSelectedRunId(j.data.id);
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = async (id: string, status: "APPROVED" | "PAID") => {
    await fetch(withBasePath("/api/payroll"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#D97706]" />
            ການຄິດໄລ່ເງິນເດືອນ (Payroll) & ໃບສະລິບ (Payslip)
          </h1>
          <p className="text-xs text-slate-500">
            ລວມເງິນເດືອນພື້ນຖານ + OT + ສະຫວັດດີການ/ໂບນັດ − ຫັກມາຊ້າ/ລາບໍ່ຮັບເງິນເດືອນ − ປະກັນສັງຄົມ − ພາສີລາຍໄດ້ ໃນ Transaction ດຽວ
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> ສ້າງຮອບຄິດໄລ່ເງິນເດືອນໃໝ່
        </Button>
      </div>

      {/* Payroll Run Tabs */}
      {runs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {runs.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRunId(r.id)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                activeRun?.id === r.id
                  ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {r.runNo} (ເດືອນ {r.month}/{r.year}) · {r.status}
            </button>
          ))}
        </div>
      )}

      {activeRun ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Card className="p-4 border-l-4 border-l-[#1E3A8A]">
              <p className="text-xs text-slate-500">ຮອບເງິນເດືອນ</p>
              <p className="text-lg font-bold text-[#1E3A8A]">{activeRun.month}/{activeRun.year}</p>
              <Badge variant={activeRun.status === "PAID" ? "success" : activeRun.status === "APPROVED" ? "info" : "warning"} className="mt-1">
                {activeRun.status} ({activeRun.employeeCount} ຄົນ)
              </Badge>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">ລວມລາຍຮັບ (Total Gross)</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{formatCurrency(activeRun.totalGross, currencySymbol)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">ລວມລາຍການຫັກ (Deductions)</p>
              <p className="mt-1 text-lg font-bold text-rose-600">− {formatCurrency(activeRun.totalDeductions, currencySymbol)}</p>
            </Card>
            <Card className="p-4 border-l-4 border-l-emerald-600">
              <p className="text-xs text-slate-500">ຍອດຈ່າຍສຸດທິ (Total Net)</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{formatCurrency(activeRun.totalNet, currencySymbol)}</p>
            </Card>
          </div>

          <div className="flex justify-end gap-2">
            {activeRun.status === "DRAFT" && (
              <Button variant="accent" onClick={() => updateStatus(activeRun.id, "APPROVED")}>
                <CheckCircle2 className="h-4 w-4" /> ອະນຸມັດຮອບເງິນເດືອນ (Approve)
              </Button>
            )}
            {activeRun.status === "APPROVED" && (
              <Button variant="success" onClick={() => updateStatus(activeRun.id, "PAID")}>
                <CheckCircle2 className="h-4 w-4" /> ຢືນຢັນຈ່າຍເງິນແລ້ວ (Mark Paid)
              </Button>
            )}
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[#1E3A8A] text-white">
                  <tr>
                    <th className="px-3 py-2.5">ພະນັກງານ</th>
                    <th className="px-3 py-2.5 text-right">ເງິນເດືອນພື້ນຖານ</th>
                    <th className="px-3 py-2.5 text-right">OT</th>
                    <th className="px-3 py-2.5 text-right">ສະຫວັດດີການ/ໂບນັດ</th>
                    <th className="px-3 py-2.5 text-right">ຫັກຊ້າ/ຂາດ</th>
                    <th className="px-3 py-2.5 text-right">SSO + ພາສີ</th>
                    <th className="px-3 py-2.5 text-right">ຮັບສຸດທິ (Net)</th>
                    <th className="px-3 py-2.5 text-center">ສະລິບ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeRun.items.map((item, idx) => (
                    <tr key={item.id} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{item.employee.firstName} {item.employee.lastName}</p>
                        <p className="text-[11px] text-slate-500">{item.employee.code} · {item.employee.department.name}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(item.baseSalary, "")}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-blue-700">{formatCurrency(item.otAmount, "")}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-emerald-700">
                        {formatCurrency(Number(item.welfareAllowance) + Number(item.welfareClaims) + Number(item.bonusAmount), "")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-rose-600">
                        {formatCurrency(Number(item.lateDeduction) + Number(item.unpaidLeaveDeduction), "")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-rose-600">
                        {formatCurrency(Number(item.ssoDeduction) + Number(item.taxDeduction), "")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1E3A8A]">
                        {formatCurrency(item.netSalary, currencySymbol)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Link
                          href={`/payroll/payslip/${item.id}`}
                          className="inline-flex items-center gap-1 rounded border border-[#1E3A8A] bg-[#EFF6FF] px-2 py-1 text-[11px] font-semibold text-[#1E3A8A] hover:bg-blue-100"
                        >
                          <Printer className="h-3 w-3" /> Payslip
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        <Card className="p-10 text-center space-y-3">
          <p className="text-slate-500 text-sm">ຍັງບໍ່ມີຮອບຄິດໄລ່ເງິນເດືອນ — ກົດປຸ່ມດ້ານເທິງເພື່ອສ້າງຮອບເງິນເດືອນທຳອິດ</p>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="ສ້າງຮອບຄິດໄລ່ເງິນເດືອນປະຈຳເດືອນ">
        <form onSubmit={handleGenerate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>ປີ (Year)</Label>
              <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} required />
            </div>
            <div>
              <Label>ເດືອນ (1-12)</Label>
              <Input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} required />
            </div>
          </div>
          <div>
            <Label>ໝາຍເຫດ</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="ເງິນເດືອນປະຈຳເດືອນ..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit" disabled={busy}>{busy ? "ກຳລັງຄິດໄລ່..." : "ຄິດໄລ່ເງິນເດືອນທັນທີ"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
