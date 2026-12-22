"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, TrendingUp, Award } from "lucide-react";
import { Button, Card, Input, Label, Modal, Select, Textarea, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatCurrency, formatDate } from "@/lib/format";

interface EvalRow {
  id: string;
  evalNo: string;
  periodLabel: string;
  evaluatorName: string;
  totalScore: string | number;
  grade: string;
  strengths: string | null;
  improvements: string | null;
  evaluatedAt: string;
  employee: { code: string; firstName: string; lastName: string; department: { name: string } };
}

interface TrainingRow {
  id: string;
  trainingDate: string;
  provider: string | null;
  status: string;
  score: string | number | null;
  certificateNo: string | null;
  cost: string | number;
  employee: { code: string; firstName: string; lastName: string };
  catalog: { code: string; name: string; durationHours: number };
}

interface CatalogItem {
  id: string;
  code: string;
  name: string;
  catalogType: "KPI" | "TRAINING";
  weightPercent: string | number;
  maxScore: string | number;
}

export default function PerformancePage() {
  const [tab, setTab] = useState<"KPI" | "TRAINING">("KPI");
  const [evaluations, setEvaluations] = useState<EvalRow[]>([]);
  const [trainings, setTrainings] = useState<TrainingRow[]>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; code: string; firstName: string; lastName: string }>>([]);
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([]);

  const [kpiOpen, setKpiOpen] = useState(false);
  const [trnOpen, setTrnOpen] = useState(false);

  const [kpiEmpId, setKpiEmpId] = useState("");
  const [periodLabel, setPeriodLabel] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-Q${Math.floor(now.getMonth() / 3) + 1}`;
  });
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
  const [scores, setScores] = useState<Record<string, number>>({});

  const [trnForm, setTrnForm] = useState({
    employeeId: "",
    catalogId: "",
    trainingDate: new Date().toISOString().slice(0, 10),
    provider: "",
    status: "COMPLETED",
    score: "",
    certificateNo: "",
    cost: "0",
  });

  const kpiCatalogs = catalogs.filter((c) => c.catalogType === "KPI");
  const trnCatalogs = catalogs.filter((c) => c.catalogType === "TRAINING");

  const loadData = useCallback(async () => {
    const [perfRes, empRes, catRes] = await Promise.all([
      fetch(withBasePath("/api/performance")).then((r) => r.json()),
      fetch(withBasePath("/api/employees")).then((r) => r.json()),
      fetch(withBasePath("/api/kpi-catalog")).then((r) => r.json()),
    ]);
    setEvaluations(perfRes.evaluations ?? []);
    setTrainings(perfRes.trainings ?? []);
    setEmployees(empRes.data ?? []);
    const cats: CatalogItem[] = catRes.data ?? [];
    setCatalogs(cats);

    if (empRes.data?.[0]) {
      setKpiEmpId((p) => p || empRes.data[0].id);
      setTrnForm((p) => ({ ...p, employeeId: p.employeeId || empRes.data[0].id }));
    }
    const firstTrn = cats.find((c) => c.catalogType === "TRAINING");
    if (firstTrn) {
      setTrnForm((p) => ({ ...p, catalogId: p.catalogId || firstTrn.id }));
    }
    const initScores: Record<string, number> = {};
    cats.filter((c) => c.catalogType === "KPI").forEach((c) => { initScores[c.id] = 85; });
    setScores(initScores);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitKpi = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = kpiCatalogs.map((c) => ({
      catalogId: c.id,
      weightPercent: Number(c.weightPercent),
      maxScore: Number(c.maxScore),
      score: scores[c.id] ?? 80,
    }));
    const res = await fetch(withBasePath("/api/performance"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "KPI", employeeId: kpiEmpId, periodLabel, strengths, improvements, items }),
    });
    if (res.ok) {
      setKpiOpen(false);
      await loadData();
    } else {
      const j = await res.json();
      alert(j.error ?? "Error");
    }
  };

  const submitTrn = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(withBasePath("/api/performance"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "TRAINING", ...trnForm }),
    });
    if (res.ok) {
      setTrnOpen(false);
      await loadData();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#D97706]" />
            ການປະເມີນຜົນງານ (KPI) & ການຝຶກອົບຮົມພະນັກງານ
          </h1>
          <p className="text-xs text-slate-500">
            ປະເມີນ KPI ແບບຖ່ວງນ້ຳໜັກອັດຕະໂນມັດ (ເກຣດ A–F) ແລະ ຕິດຕາມປະຫວັດການຝຶກອົບຮົມ/ໃບຢັ້ງຢືນ
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="accent" onClick={() => setTrnOpen(true)}>
            <Award className="h-4 w-4" /> ບັນທຶກການຝຶກອົບຮົມ
          </Button>
          <Button onClick={() => setKpiOpen(true)}>
            <Plus className="h-4 w-4" /> ປະເມີນ KPI ໃໝ່
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <Button size="sm" variant={tab === "KPI" ? "primary" : "outline"} onClick={() => setTab("KPI")}>
          ຜົນການປະເມີນ KPI ({evaluations.length})
        </Button>
        <Button size="sm" variant={tab === "TRAINING" ? "primary" : "outline"} onClick={() => setTab("TRAINING")}>
          ປະຫວັດການຝຶກອົບຮົມ ({trainings.length})
        </Button>
      </div>

      {tab === "KPI" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#1E3A8A] text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5">ເລກທີ</th>
                  <th className="px-4 py-2.5">ຮອບປະເມີນ</th>
                  <th className="px-4 py-2.5">ພະນັກງານ</th>
                  <th className="px-4 py-2.5">ຄະແນນລວມ</th>
                  <th className="px-4 py-2.5">ເກຣດ</th>
                  <th className="px-4 py-2.5">ຈຸດແຂງ / ຂໍ້ສະເໜີ</th>
                  <th className="px-4 py-2.5">ຜູ້ປະເມີນ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {evaluations.map((ev, i) => (
                  <tr key={ev.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-4 py-2.5 font-mono text-xs font-bold text-[#1E3A8A]">{ev.evalNo}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{ev.periodLabel}</td>
                    <td className="px-4 py-2.5 font-semibold">{ev.employee.firstName} {ev.employee.lastName} ({ev.employee.code})</td>
                    <td className="px-4 py-2.5 font-bold text-[#1E3A8A]">{Number(ev.totalScore).toFixed(1)} / 100</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={ev.grade === "A" || ev.grade === "B+" ? "success" : "info"}>{ev.grade}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{ev.strengths ?? "-"}</td>
                    <td className="px-4 py-2.5 text-xs">{ev.evaluatorName}</td>
                  </tr>
                ))}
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
                  <th className="px-4 py-2.5">ວັນທີ</th>
                  <th className="px-4 py-2.5">ພະນັກງານ</th>
                  <th className="px-4 py-2.5">ຫຼັກສູດຝຶກອົບຮົມ</th>
                  <th className="px-4 py-2.5">ໜ່ວຍງານຈັດ</th>
                  <th className="px-4 py-2.5">ເລກໃບຢັ້ງຢືນ</th>
                  <th className="px-4 py-2.5">ຄ່າໃຊ້ຈ່າຍ</th>
                  <th className="px-4 py-2.5">ສະຖານະ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {trainings.map((tr, i) => (
                  <tr key={tr.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatDate(tr.trainingDate)}</td>
                    <td className="px-4 py-2.5 font-semibold">{tr.employee.firstName} {tr.employee.lastName}</td>
                    <td className="px-4 py-2.5 text-xs">{tr.catalog.name} ({tr.catalog.durationHours}h)</td>
                    <td className="px-4 py-2.5 text-xs">{tr.provider ?? "-"}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{tr.certificateNo ?? "-"}</td>
                    <td className="px-4 py-2.5 text-xs">{formatCurrency(tr.cost)}</td>
                    <td className="px-4 py-2.5"><Badge variant={tr.status === "COMPLETED" ? "success" : "info"}>{tr.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={kpiOpen} onClose={() => setKpiOpen(false)} title="ບັນທຶກການປະເມີນຜົນງານ (KPI)" maxWidth="max-w-2xl">
        <form onSubmit={submitKpi} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ພະນັກງານ</Label>
              <Select value={kpiEmpId} onChange={(e) => setKpiEmpId(e.target.value)} required>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>)}
              </Select>
            </div>
            <div>
              <Label>ຮອບປະເມີນ (ເຊັ່ນ 2026-Q4)</Label>
              <Input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-bold text-[#1E3A8A]">ໃຫ້ຄະແນນຕາມເກນ KPI:</p>
            {kpiCatalogs.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 text-xs">
                <span className="flex-1 font-medium">{c.name} (ນ້ຳໜັກ {Number(c.weightPercent)}%)</span>
                <Input
                  type="number"
                  min={0}
                  max={Number(c.maxScore)}
                  className="w-24"
                  value={scores[c.id] ?? 80}
                  onChange={(e) => setScores({ ...scores, [c.id]: Number(e.target.value) })}
                />
              </div>
            ))}
          </div>
          <div>
            <Label>ຈຸດແຂງ</Label>
            <Textarea value={strengths} onChange={(e) => setStrengths(e.target.value)} />
          </div>
          <div>
            <Label>ຈຸດທີ່ຄວນພັດທະນາເພີ່ມເຕີມ</Label>
            <Textarea value={improvements} onChange={(e) => setImprovements(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setKpiOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit">ບັນທຶກຜົນປະເມີນ KPI</Button>
          </div>
        </form>
      </Modal>

      <Modal open={trnOpen} onClose={() => setTrnOpen(false)} title="ບັນທຶກການຝຶກອົບຮົມພະນັກງານ">
        <form onSubmit={submitTrn} className="space-y-3">
          <div>
            <Label>ພະນັກງານ</Label>
            <Select value={trnForm.employeeId} onChange={(e) => setTrnForm({ ...trnForm, employeeId: e.target.value })} required>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.code} — {e.firstName} {e.lastName}</option>)}
            </Select>
          </div>
          <div>
            <Label>ຫຼັກສູດຝຶກອົບຮົມ</Label>
            <Select value={trnForm.catalogId} onChange={(e) => setTrnForm({ ...trnForm, catalogId: e.target.value })} required>
              {trnCatalogs.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ວັນທີຝຶກອົບຮົມ</Label>
              <Input type="date" value={trnForm.trainingDate} onChange={(e) => setTrnForm({ ...trnForm, trainingDate: e.target.value })} required />
            </div>
            <div>
              <Label>ສະຖານະ</Label>
              <Select value={trnForm.status} onChange={(e) => setTrnForm({ ...trnForm, status: e.target.value })}>
                <option value="ENROLLED">ລົງທະບຽນແລ້ວ</option>
                <option value="IN_PROGRESS">ກຳລັງຮຽນ</option>
                <option value="COMPLETED">ສຳເລັດແລ້ວ</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>ໜ່ວຍງານ/ສະຖາບັນຈັດ</Label>
              <Input value={trnForm.provider} onChange={(e) => setTrnForm({ ...trnForm, provider: e.target.value })} />
            </div>
            <div>
              <Label>ເລກທີໃບຢັ້ງຢືນ</Label>
              <Input value={trnForm.certificateNo} onChange={(e) => setTrnForm({ ...trnForm, certificateNo: e.target.value })} />
            </div>
          </div>
          <div>
            <Label>ຄ່າໃຊ້ຈ່າຍ (ກີບ)</Label>
            <Input type="number" value={trnForm.cost} onChange={(e) => setTrnForm({ ...trnForm, cost: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTrnOpen(false)}>ຍົກເລີກ</Button>
            <Button type="submit" variant="accent">ບັນທຶກ</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
