import Link from "next/link";
import { auth } from "@/lib/auth";
import { getActiveOrganization } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { Card, Badge } from "@/components/ui/primitives";
import { OfficialPrintHeader, OfficialPrintSignatures } from "@/components/print/report-header";
import { PrintButton } from "@/components/print/print-button";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

const reportTabs = [
  { key: "employees", label: "1. ພະນັກງານ & ສັນຍາ" },
  { key: "attendance", label: "2. ສະແກນເຂົ້າ-ອອກ" },
  { key: "late-ot", label: "3. ມາຊ້າ & OT" },
  { key: "leave", label: "4. ລາພັກ & ໂຄຕ້າ" },
  { key: "welfare", label: "5. ສະຫວັດດີການ" },
  { key: "payroll", label: "6. ສະຫຼຸບເງິນເດືອນ" },
  { key: "kpi", label: "7. KPI & ຝຶກອົບຮົມ" },
] as const;

export default async function ReportsHubPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = "employees" } = await searchParams;
  const session = await auth();
  const org = await getActiveOrganization(session?.user?.organizationId);
  if (!org) return null;

  const sym = org.currencySymbol;
  const currentTab = reportTabs.find((t) => t.key === tab)?.key ?? "employees";

  const [employees, attendances, ots, leaves, balances, claims, payrollRuns, evals] =
    await Promise.all([
      prisma.employee.findMany({
        where: { organizationId: org.id },
        include: { department: true, position: true, shift: true },
        orderBy: { code: "asc" },
      }),
      prisma.attendanceRecord.findMany({
        where: { organizationId: org.id },
        include: { employee: { include: { department: true } } },
        orderBy: [{ workDate: "desc" }],
        take: 100,
      }),
      prisma.overtimeRequest.findMany({
        where: { organizationId: org.id },
        include: { employee: true },
        orderBy: { otDate: "desc" },
      }),
      prisma.leaveRequest.findMany({
        where: { organizationId: org.id },
        include: { employee: true, leaveType: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.leaveBalance.findMany({
        where: { employee: { organizationId: org.id }, year: new Date().getFullYear() },
        include: { employee: true, leaveType: true },
        orderBy: [{ employee: { code: "asc" } }],
      }),
      prisma.welfareClaim.findMany({
        where: { organizationId: org.id },
        include: { employee: true, welfareType: true },
        orderBy: { claimDate: "desc" },
      }),
      prisma.payrollRun.findMany({
        where: { organizationId: org.id },
        orderBy: [{ year: "desc" }, { month: "desc" }],
      }),
      prisma.performanceEvaluation.findMany({
        where: { organizationId: org.id },
        include: { employee: { include: { department: true } } },
        orderBy: { evaluatedAt: "desc" },
      }),
    ]);

  const titles: Record<string, string> = {
    employees: "ລາຍງານຂໍ້ມູນພະນັກງານ ແລະ ສັນຍາຈ້າງ",
    attendance: "ລາຍງານການສະແກນເຂົ້າ-ອອກວຽກ (Attendance Log)",
    "late-ot": "ລາຍງານສະຫຼຸບການມາຊ້າ ແລະ ການເຮັດວຽກລ່ວງເວລາ (OT)",
    leave: "ລາຍງານການລາພັກ ແລະ ຍອດໂຄຕ້າວັນພັກຄົງເຫຼືອ",
    welfare: "ລາຍງານສະຫວັດດີການ ແລະ ການເບີກຈ່າຍສະຫວັດດີການ",
    payroll: "ລາຍງານສະຫຼຸບການຈ່າຍເງິນເດືອນ (Monthly Payroll Summary)",
    kpi: "ລາຍງານຜົນການປະເມີນ KPI ພະນັກງານ",
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A]">ສູນລາຍງານທາງການ A4 ພ້ອມພິມ</h1>
          <p className="text-xs text-slate-500">ເລືອກປະເພດລາຍງານ ແລ້ວກົດພິມ A4 ພ້ອມຫົວເອກະສານທາງການລາວ ແລະ ຊ່ອງລາຍເຊັນ</p>
        </div>
        <PrintButton />
      </div>

      <div className="no-print flex flex-wrap gap-1.5">
        {reportTabs.map((t) => (
          <Link
            key={t.key}
            href={`/reports?tab=${t.key}`}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              currentTab === t.key
                ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <Card className="print-sheet p-8">
        <OfficialPrintHeader
          orgNameLo={org.nameLo}
          orgAddressLo={org.addressLo}
          orgPhone={org.phone}
          title={titles[currentTab]}
          subtitle={`ອົງກອນ: ${org.nameEn} (${org.code})`}
        />

        {currentTab === "employees" && (
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2">ລະຫັດ</th>
                <th className="border border-slate-300 px-2.5 py-2">ຊື່-ນາມສະກຸນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ພະແນກ / ຕຳແໜ່ງ</th>
                <th className="border border-slate-300 px-2.5 py-2">ສັນຍາຈ້າງ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ເງິນເດືອນພື້ນຖານ</th>
                <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="even:bg-slate-50">
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono font-semibold">{e.code}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{e.firstName} {e.lastName}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{e.department.name} / {e.position.name}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{e.contractType} {e.contractEndDate ? `(ໝົດ ${formatDate(e.contractEndDate)})` : ""}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">{formatCurrency(e.baseSalary, sym)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {currentTab === "attendance" && (
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2">ວັນທີ</th>
                <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                <th className="border border-slate-300 px-2.5 py-2">ເຂົ້າ</th>
                <th className="border border-slate-300 px-2.5 py-2">ອອກ</th>
                <th className="border border-slate-300 px-2.5 py-2">ຊົ່ວໂມງ</th>
                <th className="border border-slate-300 px-2.5 py-2">ວິທີ</th>
                <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
              </tr>
            </thead>
            <tbody>
              {attendances.map((a) => (
                <tr key={a.id} className="even:bg-slate-50">
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatDate(a.workDate)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{a.employee.code} — {a.employee.firstName} {a.employee.lastName}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatTime(a.checkInAt)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatTime(a.checkOutAt)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right">{Number(a.workedHours)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{a.checkInMethod ?? "-"}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {currentTab === "late-ot" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#1E3A8A]">ລາຍການ OT ພະນັກງານ</h3>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="border border-slate-300 px-2.5 py-2">ເລກທີ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ວັນທີ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ຊົ່ວໂມງ × ອັດຕາ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
                </tr>
              </thead>
              <tbody>
                {ots.map((o) => (
                  <tr key={o.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{o.requestNo}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatDate(o.otDate)}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{o.employee.firstName} {o.employee.lastName}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{Number(o.hours)} ຊມ. × {Number(o.multiplier)}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {currentTab === "leave" && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-[#1E3A8A]">ປະຫວັດການລາພັກ</h3>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="border border-slate-300 px-2.5 py-2">ເລກທີ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ປະເພດການລາ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ຊ່ວງວັນທີ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ຈຳນວນວັນ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{l.requestNo}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{l.employee.firstName} {l.employee.lastName}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{l.leaveType.name}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatDate(l.startDate)} – {formatDate(l.endDate)}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5 text-right">{Number(l.totalDays)}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 className="text-sm font-bold text-[#1E3A8A]">ຍອດໂຄຕ້າວັນພັກຄົງເຫຼືອປະຈຳປີ</h3>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                  <th className="border border-slate-300 px-2.5 py-2">ປະເພດລາ</th>
                  <th className="border border-slate-300 px-2.5 py-2 text-right">ສິດທັງໝົດ</th>
                  <th className="border border-slate-300 px-2.5 py-2 text-right">ໃຊ້ແລ້ວ</th>
                  <th className="border border-slate-300 px-2.5 py-2 text-right">ຄົງເຫຼືອ</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((b) => {
                  const tot = Number(b.entitledDays) + Number(b.carriedOverDays);
                  return (
                    <tr key={b.id} className="even:bg-slate-50">
                      <td className="border border-slate-300 px-2.5 py-1.5">{b.employee.code} — {b.employee.firstName}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{b.leaveType.name}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right">{tot}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right">{Number(b.usedDays)}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right font-bold">{tot - Number(b.usedDays)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {currentTab === "welfare" && (
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2">ເລກທີ</th>
                <th className="border border-slate-300 px-2.5 py-2">ວັນທີ</th>
                <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                <th className="border border-slate-300 px-2.5 py-2">ປະເພດສະຫວັດດີການ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຈຳນວນເງິນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id} className="even:bg-slate-50">
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{c.claimNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{formatDate(c.claimDate)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{c.employee.firstName} {c.employee.lastName}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{c.welfareType.name}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">{formatCurrency(c.amount, sym)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {currentTab === "payroll" && (
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2">ເລກທີຮອບ</th>
                <th className="border border-slate-300 px-2.5 py-2">ງວດເດືອນ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ພະນັກງານ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ລວມລາຍຮັບ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ລວມຫັກ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຈ່າຍສຸດທິ</th>
                <th className="border border-slate-300 px-2.5 py-2">ສະຖານະ</th>
              </tr>
            </thead>
            <tbody>
              {payrollRuns.map((r) => (
                <tr key={r.id} className="even:bg-slate-50">
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{r.runNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{r.month}/{r.year}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right">{r.employeeCount}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">{formatCurrency(r.totalGross, sym)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">{formatCurrency(r.totalDeductions, sym)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono font-bold">{formatCurrency(r.totalNet, sym)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5"><Badge variant="info">{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {currentTab === "kpi" && (
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2">ເລກທີ</th>
                <th className="border border-slate-300 px-2.5 py-2">ຮອບປະເມີນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ພະນັກງານ</th>
                <th className="border border-slate-300 px-2.5 py-2">ພະແນກ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຄະແນນ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-center">ເກຣດ</th>
              </tr>
            </thead>
            <tbody>
              {evals.map((ev) => (
                <tr key={ev.id} className="even:bg-slate-50">
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{ev.evalNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{ev.periodLabel}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{ev.employee.firstName} {ev.employee.lastName}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{ev.employee.department.name}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-bold">{Number(ev.totalScore).toFixed(1)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center font-bold text-[#1E3A8A]">{ev.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <OfficialPrintSignatures />
      </Card>
    </div>
  );
}
