import Link from "next/link";
import {
  Users,
  UserCheck,
  CalendarOff,
  Wallet,
  AlertTriangle,
  ScanLine,
  Gift,
  Clock,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveOrganization } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { Card, Badge } from "@/components/ui/primitives";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

export default async function DashboardPage() {
  const session = await auth();
  const org = await getActiveOrganization(session?.user?.organizationId);
  if (!org) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-600">ກະລຸນາສ້າງຂໍ້ມູນອົງກອນໃນລະບົບກ່ອນ.</p>
      </Card>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const in30Days = new Date(today);
  in30Days.setDate(in30Days.getDate() + 45);

  const [
    totalEmployees,
    todayAttendances,
    pendingLeaves,
    pendingWelfare,
    pendingOt,
    latestPayroll,
    expiringContracts,
    recentAttendances,
  ] = await Promise.all([
    prisma.employee.count({ where: { organizationId: org.id, status: "ACTIVE" } }),
    prisma.attendanceRecord.findMany({
      where: { organizationId: org.id, workDate: today },
      include: { employee: { include: { department: true } } },
    }),
    prisma.leaveRequest.count({
      where: { organizationId: org.id, status: { in: ["PENDING", "MANAGER_APPROVED"] } },
    }),
    prisma.welfareClaim.count({
      where: { organizationId: org.id, status: "PENDING" },
    }),
    prisma.overtimeRequest.count({
      where: { organizationId: org.id, status: "PENDING" },
    }),
    prisma.payrollRun.findFirst({
      where: { organizationId: org.id },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    }),
    prisma.employee.findMany({
      where: {
        organizationId: org.id,
        status: "ACTIVE",
        contractEndDate: { lte: in30Days, gte: today },
      },
      include: { department: true },
      take: 5,
    }),
    prisma.attendanceRecord.findMany({
      where: { organizationId: org.id },
      include: { employee: { include: { department: true } } },
      orderBy: [{ workDate: "desc" }, { checkInAt: "desc" }],
      take: 8,
    }),
  ]);

  const checkedInCount = todayAttendances.filter((a) => a.checkInAt).length;
  const lateTodayCount = todayAttendances.filter((a) => a.lateMinutes > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E3A8A]">
            ພາບລວມລະບົບຄຸ້ມຄອງພະນັກງານ (HRMS Dashboard)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            ອົງກອນປັດຈຸບັນ: <span className="font-semibold text-slate-800">{org.nameLo}</span> ({org.code})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/attendance-scan"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172554] shadow-sm"
          >
            <ScanLine className="h-4 w-4 text-[#F59E0B]" />
            ສະແກນເຂົ້າ-ອອກວຽກ
          </Link>
          <Link
            href="/leave-requests"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CalendarOff className="h-4 w-4 text-[#1E3A8A]" />
            ຂໍລາພັກ
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 border-l-4 border-l-[#1E3A8A]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">ພະນັກງານທັງໝົດ (Active)</p>
              <p className="mt-1 text-2xl font-bold text-[#1E3A8A]">{totalEmployees}</p>
              <p className="mt-1 text-xs text-slate-500">ຄົນໃນອົງກອນນີ້</p>
            </div>
            <div className="rounded-xl bg-[#EFF6FF] p-3 text-[#1E3A8A]">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-emerald-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">ສະແກນເຂົ້າວຽກມື້ນີ້</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {checkedInCount} / {totalEmployees}
              </p>
              <p className="mt-1 text-xs text-amber-600">ມາຊ້າ {lateTodayCount} ຄົນ</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-[#D97706]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">ລໍຖ້າອະນຸມັດ (ລາ / OT / ສະຫວັດດີການ)</p>
              <p className="mt-1 text-2xl font-bold text-[#D97706]">
                {pendingLeaves + pendingOt + pendingWelfare}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                ລາ {pendingLeaves} · OT {pendingOt} · ສະຫວັດດີການ {pendingWelfare}
              </p>
            </div>
            <div className="rounded-xl bg-[#FEF3C7] p-3 text-[#D97706]">
              <Gift className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-indigo-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">ຍອດເງິນເດືອນຫຼ້າສຸດ (Net Payroll)</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {latestPayroll ? formatCurrency(latestPayroll.totalNet, org.currencySymbol) : "ຍັງບໍ່ມີຮອບ"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {latestPayroll ? `ເດືອນ ${latestPayroll.month}/${latestPayroll.year} (${latestPayroll.status})` : "ໄປທີ່ໜ້າ Payroll ເພື່ອສ້າງ"}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-[#EFF6FF] px-5 py-3.5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#1E3A8A]">
              <Clock className="h-4 w-4 text-[#D97706]" />
              ບັນທຶກການສະແກນເຂົ້າ-ອອກວຽກຫຼ້າສຸດ
            </h3>
            <Link href="/attendance-logs" className="text-xs font-semibold text-[#1E3A8A] hover:underline">
              ເບິ່ງທັງໝົດ →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5">ພະນັກງານ</th>
                  <th className="px-4 py-2.5">ວັນທີ</th>
                  <th className="px-4 py-2.5">ເຂົ້າ-ອອກ</th>
                  <th className="px-4 py-2.5">ວິທີ</th>
                  <th className="px-4 py-2.5">ສະຖານະ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAttendances.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-slate-900">
                        {r.employee.firstName} {r.employee.lastName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {r.employee.code} · {r.employee.department.name}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{formatDate(r.workDate)}</td>
                    <td className="px-4 py-2.5 text-xs font-mono">
                      {formatTime(r.checkInAt)} — {formatTime(r.checkOutAt)}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <Badge variant="info">{r.checkInMethod ?? "-"}</Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge
                        variant={
                          r.status === "ON_TIME"
                            ? "success"
                            : r.status === "ABSENT"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {r.status}
                        {r.lateMinutes > 0 ? ` (${r.lateMinutes}m)` : ""}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {recentAttendances.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      ຍັງບໍ່ມີຂໍ້ມູນການສະແກນ
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 bg-[#FEF3C7] px-5 py-3.5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
              ແຈ້ງເຕືອນສຳຄັນ & ສັນຍາໃກ້ໝົດອາຍຸ
            </h3>
          </div>
          <div className="p-4 space-y-3 text-sm">
            {expiringContracts.length > 0 ? (
              expiringContracts.map((emp) => (
                <div
                  key={emp.id}
                  className="rounded-lg border border-amber-200 bg-amber-50/70 p-3"
                >
                  <p className="font-semibold text-slate-900">
                    {emp.firstName} {emp.lastName} ({emp.code})
                  </p>
                  <p className="text-xs text-slate-600">{emp.department.name}</p>
                  <p className="mt-1 text-xs font-semibold text-amber-800">
                    ໝົດສັນຍາ: {formatDate(emp.contractEndDate)} ({emp.contractType})
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">ບໍ່ມີສັນຍາຈ້າງທີ່ໃກ້ໝົດອາຍຸໃນ 45 ວັນຂ້າງໜ້າ.</p>
            )}

            <div className="pt-3 border-t border-slate-200 space-y-1.5">
              <p className="text-xs font-bold text-[#1E3A8A]">ທາງລັດສຳລັບ HR / ຜູ້ໃຊ້:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {session?.user?.role === "ADMIN" && (
                  <Link href="/scan-zones" className="col-span-2 rounded-lg border border-blue-200 bg-[#EFF6FF] p-2.5 hover:bg-blue-100 font-semibold text-[#1E3A8A]">
                    + ກຳນົດພື້ນທີ່ສະແກນ (Admin Scan Zones)
                  </Link>
                )}
                <Link href="/leave-types" className="rounded-lg border border-slate-200 p-2 hover:bg-[#EFF6FF] font-medium text-slate-700">
                  + ຕັ້ງຄ່າປະເພດລາພັກ
                </Link>
                <Link href="/welfare-types" className="rounded-lg border border-slate-200 p-2 hover:bg-[#EFF6FF] font-medium text-slate-700">
                  + ຕັ້ງຄ່າສະຫວັດດີການ
                </Link>
                <Link href="/payroll" className="rounded-lg border border-slate-200 p-2 hover:bg-[#EFF6FF] font-medium text-slate-700">
                  + ຄິດໄລ່ເງິນເດືອນ
                </Link>
                <Link href="/reports/id-cards" className="rounded-lg border border-slate-200 p-2 hover:bg-[#EFF6FF] font-medium text-slate-700">
                  + ພິມບັດ QR Code
                </Link>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
