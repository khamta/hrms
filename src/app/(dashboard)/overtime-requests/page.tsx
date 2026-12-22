"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Check, X, Timer } from "lucide-react";
import { Button, Card, Input, Label, Modal, Select, Textarea, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatDate } from "@/lib/format";

interface OtRow {
  id: string;
  requestNo: string;
  otDate: string;
  startTime: string;
  endTime: string;
  hours: string | number;
  otType: string;
  multiplier: string | number;
  reason: string;
  status: string;
  employee: { code: string; firstName: string; lastName: string };
}

export default function OvertimeRequestsPage() {
  const [rows, setRows] = useState<OtRow[]>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; code: string; firstName: string; lastName: string }>>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: "",
    otDate: new Date().toISOString().slice(0, 10),
    startTime: "17:30",
    endTime: "20:30",
    hours: "3",
    otType: "NORMAL_DAY",
    reason: "",
  });

  const loadData = useCallback(async () => {
    const [otRes, empRes] = await Promise.all([
      fetch(withBasePath("/api/overtime-requests")).then((r) => r.json()),
      fetch(withBasePath("/api/employees")).then((r) => r.json()),
    ]);
    setRows(otRes.data ?? []);
    setEmployees(empRes.data ?? []);
    setForm((prev) => ({ ...prev, employeeId: prev.employeeId || empRes.data?.[0]?.id || "" }));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitOt = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/overtime-requests"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setOpen(false);
      setForm((prev) => ({ ...prev, reason: "" }));
      await loadData();
    }
  };

  const decide = async (id: string, decision: "APPROVED" | "REJECTED") => {
    await fetch(withBasePath("/api/overtime-requests"), {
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
            <Timer className="h-5 w-5 text-[#D97706]" />
            ການຂໍເຮັດວຽກລ່ວງເວລາ (Overtime / OT)
          </h1>
          <p className="text-xs text-slate-500">
            ອັດຕາຄູນ: ວັນທຳມະດາ x1.5 · ວັນພັກປະຈຳອາທິດ x2.0 · ວັນພັກລັດຖະການ x3.0 (ເຊື່ອມໂຍງເຂົ້າ Payroll ອັດຕະໂນມັດ)
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> ຂໍເຮັດ OT ໃໝ່
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1E3A8A] text-white text-xs">
              <tr>
                <th className="px-4 py-2.5">ເລກທີ</th>
                <th className="px-4 py-2.5">ພະນັກງານ</th>
                <th className="px-4 py-2.5">ວັນທີ / ເວລາ</th>
                <th className="px-4 py-2.5">ຊົ່ວໂມງ & ອັດຕາ</th>
                <th className="px-4 py-2.5">ເຫດຜົນ</th>
                <th className="px-4 py-2.5">ສະຖານະ</th>
                <th className="px-4 py-2.5 text-right">ອະນຸມັດ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((r, i) => (
                <tr key={r.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-[#1E3A8A]">{r.requestNo}</td>
                  <td className="px-4 py-2.5 font-semibold">{r.employee.firstName} {r.employee.lastName} ({r.employee.code})</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{formatDate(r.otDate)} ({r.startTime}–{r.endTime})</td>
                  <td className="px-4 py-2.5 text-xs font-bold">{Number(r.hours)} ຊມ. × {Number(r.multiplier)}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{r.reason}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant={r.status === "APPROVED" ? "success" : r.status === "REJECTED" ? "danger" : "warning"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {r.status === "PENDING" && (
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="success" onClick={() => decide(r.id, "APPROVED")}>
                          <Check className="h-3.5 w-3.5" /> ອະນຸມັດ
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => decide(r.id, "REJECTED")}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">ຍັງບໍ່ມີຄຳຂໍ OT</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="ຍື່ນຄຳຂໍເຮັດວຽກລ່ວງເວລາ (OT)">
        <form onSubmit={submitOt} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} required>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ວັນທີເຮັດ OT</Label>
              <Input type="date" value={form.otDate} onChange={(e) => setForm({ ...form, otDate: e.target.value })} required />
            </div>
            <div>
              <Label>ປະເພດ OT</Label>
              <Select value={form.otType} onChange={(e) => setForm({ ...form, otType: e.target.value })}>
                <option value="NORMAL_DAY">ວັນທຳມະດາ (x1.5)</option>
                <option value="WEEKEND">ວັນພັກປະຈຳອາທິດ (x2.0)</option>
                <option value="HOLIDAY">ວັນພັກລັດຖະການ (x3.0)</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label>ເລີ່ມເວລາ</Label>
              <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            </div>
            <div>
              <Label>ສິ້ນສຸດ</Label>
              <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
            </div>
            <div>
              <Label>ຈຳນວນຊົ່ວໂມງ</Label>
              <Input type="number" step="0.5" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} required />
            </div>
          </div>
          <div>
            <Label>ລາຍລະອຽດໜ້າວຽກ OT</Label>
            <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit">ສົ່ງຄຳຂໍ OT</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
