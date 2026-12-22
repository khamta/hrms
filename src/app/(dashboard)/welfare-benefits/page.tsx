"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Check, X, Gift } from "lucide-react";
import { Button, Card, Input, Label, Modal, Select, Textarea, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatCurrency, formatDate } from "@/lib/format";

interface AssignmentRow {
  id: string;
  customAmount: string | number | null;
  note: string | null;
  employee: { code: string; firstName: string; lastName: string };
  welfareType: { code: string; name: string; category: string; calcMode: string; defaultAmount: string | number; isDeduction: boolean };
}

interface ClaimRow {
  id: string;
  claimNo: string;
  claimDate: string;
  amount: string | number;
  description: string;
  receiptRef: string | null;
  status: string;
  employee: { code: string; firstName: string; lastName: string };
  welfareType: { code: string; name: string };
}

export default function WelfareBenefitsPage() {
  const [tab, setTab] = useState<"CLAIMS" | "ASSIGNMENTS">("CLAIMS");
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; code: string; firstName: string; lastName: string }>>([]);
  const [welfareTypes, setWelfareTypes] = useState<Array<{ id: string; code: string; name: string; calcMode: string }>>([]);

  const [claimOpen, setClaimOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const [claimForm, setClaimForm] = useState({ employeeId: "", welfareTypeId: "", amount: "", description: "", receiptRef: "" });
  const [assignForm, setAssignForm] = useState({ employeeId: "", welfareTypeId: "", customAmount: "", note: "" });

  const loadData = useCallback(async () => {
    const [wfRes, empRes, typeRes] = await Promise.all([
      fetch(withBasePath("/api/welfare")).then((r) => r.json()),
      fetch(withBasePath("/api/employees")).then((r) => r.json()),
      fetch(withBasePath("/api/welfare-types")).then((r) => r.json()),
    ]);
    setAssignments(wfRes.assignments ?? []);
    setClaims(wfRes.claims ?? []);
    setEmployees(empRes.data ?? []);
    setWelfareTypes(typeRes.data ?? []);
    const firstEmp = empRes.data?.[0]?.id ?? "";
    const firstType = typeRes.data?.[0]?.id ?? "";
    setClaimForm((p) => ({ ...p, employeeId: p.employeeId || firstEmp, welfareTypeId: p.welfareTypeId || firstType }));
    setAssignForm((p) => ({ ...p, employeeId: p.employeeId || firstEmp, welfareTypeId: p.welfareTypeId || firstType }));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/welfare"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "CLAIM", ...claimForm }),
    });
    const j = await res.json();
    if (!res.ok) {
      alert(j.error ?? "ບໍ່ສາມາດຍື່ນຂໍເບີກໄດ້");
      return;
    }
    setClaimOpen(false);
    setClaimForm((p) => ({ ...p, amount: "", description: "", receiptRef: "" }));
    await loadData();
  };

  const submitAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/welfare"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "ASSIGN",
        ...assignForm,
        customAmount: assignForm.customAmount ? Number(assignForm.customAmount) : null,
      }),
    });
    const j = await res.json();
    if (!res.ok) {
      alert(j.error ?? "Error");
      return;
    }
    setAssignOpen(false);
    await loadData();
  };

  const decideClaim = async (id: string, decision: "APPROVED" | "REJECTED") => {
    await fetch(withBasePath("/api/welfare"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision }),
    });
    await loadData();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <Gift className="h-5 w-5 text-[#D97706]" />
            ສະຫວັດດີການພະນັກງານ & ການຂໍເບີກ (Welfare & Benefits)
          </h1>
          <p className="text-xs text-slate-500">
            ຄຸ້ມຄອງທັງສະຫວັດດີການປະຈຳເດືອນ (ປະກັນສັງຄົມ, ຄ່າອາຫານ/ເດີນທາງ, ໂບນັດ) ແລະ ການຂໍເບີກຕາມສິດ (ຄ່າປິ່ນປົວ, ກອງທຶນ ฯลฯ)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="accent" onClick={() => setAssignOpen(true)}>
            <Plus className="h-4 w-4" /> ກຳນົດສິດສະຫວັດດີການປະຈຳ
          </Button>
          <Button onClick={() => setClaimOpen(true)}>
            <Plus className="h-4 w-4" /> ຍື່ນຂໍເບີກສະຫວັດດີການ
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <Button variant={tab === "CLAIMS" ? "primary" : "outline"} size="sm" onClick={() => setTab("CLAIMS")}>
          ຄຳຂໍເບີກສະຫວັດດີການ ({claims.length})
        </Button>
        <Button variant={tab === "ASSIGNMENTS" ? "primary" : "outline"} size="sm" onClick={() => setTab("ASSIGNMENTS")}>
          ສິດສະຫວັດດີການປະຈຳພະນັກງານ ({assignments.length})
        </Button>
      </div>

      {tab === "CLAIMS" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#1E3A8A] text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5">ເລກທີ</th>
                  <th className="px-4 py-2.5">ວັນທີ</th>
                  <th className="px-4 py-2.5">ພະນັກງານ</th>
                  <th className="px-4 py-2.5">ປະເພດສະຫວັດດີການ</th>
                  <th className="px-4 py-2.5">ຈຳນວນເງິນ</th>
                  <th className="px-4 py-2.5">ລາຍລະອຽດ / ໃບບິນ</th>
                  <th className="px-4 py-2.5">ສະຖານະ</th>
                  <th className="px-4 py-2.5 text-right">ອະນຸມັດ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {claims.map((c, i) => (
                  <tr key={c.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-4 py-2.5 font-mono text-xs font-bold text-[#1E3A8A]">{c.claimNo}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatDate(c.claimDate)}</td>
                    <td className="px-4 py-2.5 font-semibold">{c.employee.firstName} {c.employee.lastName} ({c.employee.code})</td>
                    <td className="px-4 py-2.5 text-xs">{c.welfareType.name}</td>
                    <td className="px-4 py-2.5 font-bold text-xs text-emerald-700">{formatCurrency(c.amount)}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{c.description} {c.receiptRef ? `[${c.receiptRef}]` : ""}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={c.status === "APPROVED" ? "success" : c.status === "REJECTED" ? "danger" : "warning"}>
                        {c.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {c.status === "PENDING" && (
                        <div className="inline-flex gap-1">
                          <Button size="sm" variant="success" onClick={() => decideClaim(c.id, "APPROVED")}>
                            <Check className="h-3.5 w-3.5" /> ອະນຸມັດ
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => decideClaim(c.id, "REJECTED")}>
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {claims.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">ຍັງບໍ່ມີຄຳຂໍເບີກ</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#1E3A8A] text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5">ພະນັກງານ</th>
                  <th className="px-4 py-2.5">ສະຫວັດດີການ</th>
                  <th className="px-4 py-2.5">ຮູບແບບຄິດໄລ່</th>
                  <th className="px-4 py-2.5">ອັດຕາທີ່ໄດ້ຮັບ</th>
                  <th className="px-4 py-2.5">ປະເພດ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {assignments.map((a, i) => (
                  <tr key={a.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-4 py-2.5 font-semibold">{a.employee.code} — {a.employee.firstName} {a.employee.lastName}</td>
                    <td className="px-4 py-2.5 text-xs font-medium">{a.welfareType.name}</td>
                    <td className="px-4 py-2.5 text-xs font-mono">{a.welfareType.calcMode}</td>
                    <td className="px-4 py-2.5 text-xs font-bold">
                      {a.welfareType.calcMode === "PERCENT_SALARY"
                        ? `${Number(a.customAmount ?? a.welfareType.defaultAmount)}%`
                        : formatCurrency(a.customAmount ?? a.welfareType.defaultAmount)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant={a.welfareType.isDeduction ? "danger" : "success"}>
                        {a.welfareType.isDeduction ? "ຫັກໃນ Payroll" : "ເພີ່ມໃນ Payroll"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={claimOpen} onClose={() => setClaimOpen(false)} title="ຍື່ນຄຳຂໍເບີກສະຫວັດດີການ">
        <form onSubmit={submitClaim} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select value={claimForm.employeeId} onChange={(e) => setClaimForm({ ...claimForm, employeeId: e.target.value })} required>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>)}
            </Select>
          </div>
          <div>
            <Label>ປະເພດສະຫວັດດີການ</Label>
            <Select value={claimForm.welfareTypeId} onChange={(e) => setClaimForm({ ...claimForm, welfareTypeId: e.target.value })} required>
              {welfareTypes.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ຈຳນວນເງິນຂໍເບີກ (ກີບ)</Label>
              <Input type="number" required value={claimForm.amount} onChange={(e) => setClaimForm({ ...claimForm, amount: e.target.value })} />
            </div>
            <div>
              <Label>ເລກທີໃບບິນ / ຫຼັກຖານ</Label>
              <Input value={claimForm.receiptRef} onChange={(e) => setClaimForm({ ...claimForm, receiptRef: e.target.value })} placeholder="INV-..." />
            </div>
          </div>
          <div>
            <Label>ລາຍລະອຽດການເບີກ</Label>
            <Textarea required value={claimForm.description} onChange={(e) => setClaimForm({ ...claimForm, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setClaimOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit">ສົ່ງຄຳຂໍເບີກ</Button>
          </div>
        </form>
      </Modal>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="ກຳນົດສິດສະຫວັດດີການປະຈຳໃຫ້ພະນັກງານ">
        <form onSubmit={submitAssign} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select value={assignForm.employeeId} onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })} required>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>)}
            </Select>
          </div>
          <div>
            <Label>ປະເພດສະຫວັດດີການ</Label>
            <Select value={assignForm.welfareTypeId} onChange={(e) => setAssignForm({ ...assignForm, welfareTypeId: e.target.value })} required>
              {welfareTypes.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name} ({w.calcMode})</option>)}
            </Select>
          </div>
          <div>
            <Label>ມູນຄ່າສະເພາະບຸກຄົນ (ປ່ອຍວ່າງເພື່ອໃຊ້ຄ່າມາດຕະຖານ)</Label>
            <Input type="number" value={assignForm.customAmount} onChange={(e) => setAssignForm({ ...assignForm, customAmount: e.target.value })} placeholder="optional" />
          </div>
          <div>
            <Label>ໝາຍເຫດ</Label>
            <Input value={assignForm.note} onChange={(e) => setAssignForm({ ...assignForm, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAssignOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit" variant="accent">ບັນທຶກສິດ</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
