"use client";

import { useCallback, useEffect, useState } from "react";
import { Upload, Plus, ClipboardCheck } from "lucide-react";
import { Button, Card, Input, Label, Modal, Select, Textarea, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatDate, formatTime } from "@/lib/format";

interface AttendanceRow {
  id: string;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  checkInMethod: string | null;
  checkInZoneName: string | null;
  checkInPhoto: string | null;
  status: string;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  workedHours: string | number;
  note: string | null;
  employee: { code: string; firstName: string; lastName: string; department: { name: string } };
}

interface EmpOption {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
}

export default function AttendanceLogsPage() {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [employees, setEmployees] = useState<EmpOption[]>([]);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(true);

  const [manualOpen, setManualOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const [manualForm, setManualForm] = useState({
    employeeId: "",
    workDate: new Date().toISOString().slice(0, 10),
    checkInTime: "08:00",
    checkOutTime: "17:00",
    note: "",
  });

  const [csvText, setCsvText] = useState("");
  const [importResult, setImportResult] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [attRes, empRes] = await Promise.all([
        fetch(withBasePath(`/api/attendance/logs?month=${month}`)),
        fetch(withBasePath("/api/employees")),
      ]);
      const attJson = await attRes.json();
      const empJson = await empRes.json();
      setRows(attJson.data ?? []);
      setEmployees(empJson.data ?? []);
      if (empJson.data?.[0] && !manualForm.employeeId) {
        setManualForm((prev) => ({ ...prev, employeeId: empJson.data[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/attendance/logs"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(manualForm),
    });
    if (res.ok) {
      setManualOpen(false);
      await loadData();
    } else {
      const j = await res.json();
      alert(j.error ?? "Error");
    }
  };

  const submitImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportResult("");
    const res = await fetch(withBasePath("/api/attendance/logs"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csvText }),
    });
    const j = await res.json();
    if (res.ok) {
      setImportResult(`ນຳເຂົ້າສຳເລັດ ${j.imported} ລາຍການ${j.errors?.length ? ` (ຂ້າມ ${j.errors.length} ແຖວ)` : ""}`);
      await loadData();
    } else {
      setImportResult(j.error ?? "Import failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#D97706]" />
            ບັນທຶກເວລາເຮັດວຽກ & ນຳເຂົ້າຈາກເຄື່ອງສະແກນ (Attendance Logs & Import)
          </h1>
          <p className="text-xs text-slate-500">
            ກວດສອບເວລາເຂົ້າ-ອອກ, ນຳເຂົ້າ CSV/Excel ຈາກເຄື່ອງສະແກນລາຍນິ້ວມື/ໃບໜ້າ ແລະ ບັນທຶກແທນໂດຍ HR
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-40"
          />
          <Button variant="accent" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            Import CSV ເຄື່ອງສະແກນ
          </Button>
          <Button onClick={() => setManualOpen(true)}>
            <Plus className="h-4 w-4" />
            HR ບັນທຶກ/ແກ້ໄຂເວລາ
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1E3A8A] text-white text-xs">
              <tr>
                <th className="px-4 py-2.5">ວັນທີ</th>
                <th className="px-4 py-2.5">ພະນັກງານ</th>
                <th className="px-4 py-2.5">ເວລາເຂົ້າ</th>
                <th className="px-4 py-2.5">ເວລາອອກ</th>
                <th className="px-4 py-2.5">ຊົ່ວໂມງ</th>
                <th className="px-4 py-2.5">ວິທີສະແກນ / ພື້ນທີ່</th>
                <th className="px-4 py-2.5">ຮູບຢືນຢັນ</th>
                <th className="px-4 py-2.5">ສະຖານະ</th>
                <th className="px-4 py-2.5">ໝາຍເຫດ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-400">ກຳລັງໂຫຼດ...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-400">ບໍ່ມີຂໍ້ມູນໃນເດືອນນີ້</td></tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={r.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatDate(r.workDate)}</td>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-slate-900">{r.employee.firstName} {r.employee.lastName}</p>
                      <p className="text-xs text-slate-500">{r.employee.code} · {r.employee.department.name}</p>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatTime(r.checkInAt)}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatTime(r.checkOutAt)}</td>
                    <td className="px-4 py-2.5 font-semibold text-xs">{Number(r.workedHours)} ຊມ.</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="info">{r.checkInMethod ?? "-"}</Badge>
                      {r.checkInZoneName && (
                        <p className="mt-0.5 text-[11px] text-slate-500">{r.checkInZoneName}</p>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {r.checkInPhoto ? (
                        <img
                          src={r.checkInPhoto}
                          alt={`Check-in ${r.employee.code}`}
                          className="h-10 w-12 rounded object-cover border border-slate-200"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant={r.status === "ON_TIME" ? "success" : r.status === "ABSENT" ? "danger" : "warning"}>
                        {r.status}{r.lateMinutes > 0 ? ` (+${r.lateMinutes}m)` : ""}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">{r.note ?? "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={manualOpen} onClose={() => setManualOpen(false)} title="HR ບັນທຶກ / ປັບແກ້ເວລາເຮັດວຽກແທນ">
        <form onSubmit={submitManual} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select
              value={manualForm.employeeId}
              onChange={(e) => setManualForm({ ...manualForm, employeeId: e.target.value })}
              required
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label>ວັນທີ</Label>
              <Input type="date" value={manualForm.workDate} onChange={(e) => setManualForm({ ...manualForm, workDate: e.target.value })} required />
            </div>
            <div>
              <Label>ເວລາເຂົ້າ</Label>
              <Input type="time" value={manualForm.checkInTime} onChange={(e) => setManualForm({ ...manualForm, checkInTime: e.target.value })} />
            </div>
            <div>
              <Label>ເວລາອອກ</Label>
              <Input type="time" value={manualForm.checkOutTime} onChange={(e) => setManualForm({ ...manualForm, checkOutTime: e.target.value })} />
            </div>
          </div>
          <div>
            <Label>ເຫດຜົນການປັບແກ້ (ບັນທຶກໃນ Audit Log)</Label>
            <Input value={manualForm.note} onChange={(e) => setManualForm({ ...manualForm, note: e.target.value })} placeholder="ເຊັ່ນ: ລືມສະແກນບັດ / ໄປວຽກນອກສະຖານທີ່" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setManualOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit">ບັນທຶກເວລາ</Button>
          </div>
        </form>
      </Modal>

      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="ນຳເຂົ້າຂໍ້ມູນຈາກເຄື່ອງສະແກນລາຍນິ້ວມື / ໃບໜ້າ (CSV)">
        <form onSubmit={submitImport} className="space-y-3">
          <p className="text-xs text-slate-600">
            ຮູບແບບ CSV: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">employeeCode,YYYY-MM-DD,HH:MM,HH:MM</code> (ຮອງຮັບການອັບໂຫຼດໄຟລ໌ .csv ຫຼື ວາງຂໍ້ມູນໂດຍກົງ)
          </p>
          <Input
            type="file"
            accept=".csv,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) f.text().then(setCsvText);
            }}
          />
          <Textarea
            rows={6}
            className="font-mono text-xs"
            placeholder="code,date,checkIn,checkOut&#10;EMP-001,2026-12-14,08:00,17:00"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            required
          />
          {importResult && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
              {importResult}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setImportOpen(false)}>ປິດ</Button>
            <Button type="submit" variant="accent">ນຳເຂົ້າຂໍ້ມູນ</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
