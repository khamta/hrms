"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Check, X, CalendarOff } from "lucide-react";
import { Button, Card, Input, Label, Modal, Select, Textarea, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatDate } from "@/lib/format";

interface LeaveReq {
  id: string;
  requestNo: string;
  startDate: string;
  endDate: string;
  totalDays: string | number;
  reason: string;
  documentRef: string | null;
  status: string;
  employee: { code: string; firstName: string; lastName: string; department: { name: string } };
  leaveType: { code: string; name: string; isPaid: boolean };
}

interface BalanceRow {
  id: string;
  year: number;
  entitledDays: string | number;
  carriedOverDays: string | number;
  usedDays: string | number;
  employee: { code: string; firstName: string; lastName: string };
  leaveType: { code: string; name: string; isPaid: boolean };
}

export default function LeaveRequestsPage() {
  const [requests, setRequests] = useState<LeaveReq[]>([]);
  const [balances, setBalances] = useState<BalanceRow[]>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; code: string; firstName: string; lastName: string }>>([]);
  const [leaveTypes, setLeaveTypes] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: "",
    leaveTypeId: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: "",
    documentRef: "",
  });

  const loadData = useCallback(async () => {
    const [lvRes, empRes, ltRes] = await Promise.all([
      fetch(withBasePath("/api/leave-requests")).then((r) => r.json()),
      fetch(withBasePath("/api/employees")).then((r) => r.json()),
      fetch(withBasePath("/api/leave-types")).then((r) => r.json()),
    ]);
    setRequests(lvRes.requests ?? []);
    setBalances(lvRes.balances ?? []);
    setEmployees(empRes.data ?? []);
    setLeaveTypes(ltRes.data ?? []);
    setForm((prev) => ({
      ...prev,
      employeeId: prev.employeeId || empRes.data?.[0]?.id || "",
      leaveTypeId: prev.leaveTypeId || ltRes.data?.[0]?.id || "",
    }));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/leave-requests"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    if (!res.ok) {
      alert(j.error ?? "ຍື່ນຄຳຂໍບໍ່ສຳເລັດ");
      return;
    }
    setOpen(false);
    setForm((prev) => ({ ...prev, reason: "", documentRef: "" }));
    await loadData();
  };

  const handleDecision = async (id: string, decision: "APPROVE" | "REJECT") => {
    const res = await fetch(withBasePath("/api/leave-requests"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision }),
    });
    if (!res.ok) {
      const j = await res.json();
      alert(j.error ?? "ບໍ່ສາມາດດຳເນີນການໄດ້");
      return;
    }
    await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <CalendarOff className="h-5 w-5 text-[#D97706]" />
            ການຂໍລາພັກ, ອະນຸມັດ & ໂຄຕ້າວັນພັກຄົງເຫຼືອ
          </h1>
          <p className="text-xs text-slate-500">
            ຄິດໄລ່ວັນເຮັດວຽກອັດຕະໂນມັດ (ຫັກວັນພັກລັດຖະການ & ວັນພັກປະຈຳອາທິດ) ແລະ ຕັດໂຄຕ້າໃນ Transaction ເມື່ອອະນຸມັດ
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          ຍື່ນຄຳຂໍລາພັກໃໝ່
        </Button>
      </div>

      {/* Quota Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {balances.slice(0, 8).map((b) => {
          const total = Number(b.entitledDays) + Number(b.carriedOverDays);
          const remaining = total - Number(b.usedDays);
          return (
            <Card key={b.id} className="p-3.5 border-l-4 border-l-[#1E3A8A]">
              <p className="text-xs font-bold text-[#1E3A8A] truncate">{b.leaveType.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{b.employee.code} — {b.employee.firstName}</p>
              <div className="mt-2 flex items-baseline justify-between text-xs">
                <span>ໃຊ້ແລ້ວ: <b>{Number(b.usedDays)}</b> / {total} ວັນ</span>
                <Badge variant={remaining > 2 ? "success" : "warning"}>ເຫຼືອ {remaining} ວັນ</Badge>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Leave Requests Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1E3A8A] text-white text-xs">
              <tr>
                <th className="px-4 py-2.5">ເລກທີຄຳຂໍ</th>
                <th className="px-4 py-2.5">ພະນັກງານ</th>
                <th className="px-4 py-2.5">ປະເພດການລາ</th>
                <th className="px-4 py-2.5">ຊ່ວງວັນທີ</th>
                <th className="px-4 py-2.5">ຈຳນວນ</th>
                <th className="px-4 py-2.5">ເຫດຜົນ</th>
                <th className="px-4 py-2.5">ສະຖານະ</th>
                <th className="px-4 py-2.5 text-right">ອະນຸມັດ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {requests.map((r, i) => (
                <tr key={r.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-[#1E3A8A]">{r.requestNo}</td>
                  <td className="px-4 py-2.5">
                    <p className="font-semibold">{r.employee.firstName} {r.employee.lastName}</p>
                    <p className="text-xs text-slate-500">{r.employee.code}</p>
                  </td>
                  <td className="px-4 py-2.5 text-xs">{r.leaveType.name}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">
                    {formatDate(r.startDate)} → {formatDate(r.endDate)}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-xs">{Number(r.totalDays)} ວັນ</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600 max-w-[200px] truncate">{r.reason}</td>
                  <td className="px-4 py-2.5">
                    <Badge
                      variant={
                        r.status === "APPROVED"
                          ? "success"
                          : r.status === "REJECTED"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    {(r.status === "PENDING" || r.status === "MANAGER_APPROVED") && (
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="success" onClick={() => handleDecision(r.id, "APPROVE")}>
                          <Check className="h-3.5 w-3.5" /> ອະນຸມັດ
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleDecision(r.id, "REJECT")}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">ຍັງບໍ່ມີຄຳຂໍລາພັກ</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="ຍື່ນຄຳຂໍລາພັກໃໝ່">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} required>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>ປະເພດການລາພັກ (ຕາມນະໂຍບາຍທີ່ກຳນົດ)</Label>
            <Select value={form.leaveTypeId} onChange={(e) => setForm({ ...form, leaveTypeId: e.target.value })} required>
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>{lt.code} — {lt.name}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ແຕ່ວັນທີ</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <div>
              <Label>ເຖິງວັນທີ</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
            </div>
          </div>
          <div>
            <Label>ເລກທີເອກະສານອ້າງອີງ (ໃບຢັ້ງຢືນແພດ ຖ້າມີ)</Label>
            <Input value={form.documentRef} onChange={(e) => setForm({ ...form, documentRef: e.target.value })} placeholder="MED-2026-..." />
          </div>
          <div>
            <Label>ເຫດຜົນການລາພັກ</Label>
            <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit">ສົ່ງຄຳຂໍລາພັກ</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
