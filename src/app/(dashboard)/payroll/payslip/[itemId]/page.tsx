import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/primitives";
import { OfficialPrintHeader } from "@/components/print/report-header";
import { PrintButton } from "@/components/print/print-button";
import { formatCurrency } from "@/lib/format";

export default async function PayslipPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const item = await prisma.payrollItem.findUnique({
    where: { id: itemId },
    include: {
      payrollRun: { include: { organization: true } },
      employee: { include: { department: true, position: true } },
    },
  });

  if (!item) notFound();
  const org = item.payrollRun.organization;
  const sym = org.currencySymbol;

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <Link href="/payroll" className="text-sm font-semibold text-[#1E3A8A] hover:underline">
          ← ກັບໄປໜ້າ Payroll
        </Link>
        <PrintButton />
      </div>

      <Card className="print-sheet mx-auto max-w-3xl p-8">
        <OfficialPrintHeader
          orgNameLo={org.nameLo}
          orgAddressLo={org.addressLo}
          orgPhone={org.phone}
          title="ໃບສະລິບເງິນເດືອນພະນັກງານ (EMPLOYEE PAYSLIP)"
          subtitle={`ງວດເດືອນ ${item.payrollRun.month}/${item.payrollRun.year} · ເລກທີ ${item.payrollRun.runNo}`}
        />

        <div className="mb-5 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-[#EFF6FF]/60 p-4 text-xs">
          <div className="space-y-1">
            <p><span className="text-slate-500">ລະຫັດພະນັກງານ:</span> <b className="font-mono">{item.employee.code}</b></p>
            <p><span className="text-slate-500">ຊື່-ນາມສະກຸນ:</span> <b>{item.employee.firstName} {item.employee.lastName}</b></p>
            <p><span className="text-slate-500">ພະແນກ / ຕຳແໜ່ງ:</span> {item.employee.department.name} / {item.employee.position.name}</p>
          </div>
          <div className="space-y-1">
            <p><span className="text-slate-500">ທະນາຄານ:</span> {item.employee.bankName ?? "-"}</p>
            <p><span className="text-slate-500">ເລກບັນຊີ:</span> <span className="font-mono">{item.employee.bankAccount ?? "-"}</span></p>
            <p><span className="text-slate-500">ມາວຽກ / ມາຊ້າ / OT:</span> {item.workedDays} ວັນ · ຊ້າ {item.lateMinutes}m · OT {Number(item.otHours)}h</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-xs">
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="bg-[#1E3A8A] px-3 py-2 font-bold text-white">ລາຍຮັບ (Earnings)</div>
            <div className="divide-y divide-slate-100 p-3 space-y-1.5">
              <div className="flex justify-between pt-1"><span>ເງິນເດືອນພື້ນຖານ</span><span className="font-mono font-semibold">{formatCurrency(item.baseSalary, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ຄ່າລ່ວງເວລາ (OT)</span><span className="font-mono">{formatCurrency(item.otAmount, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ເງິນອຸດໜູນ & ສະຫວັດດີການປະຈຳ</span><span className="font-mono">{formatCurrency(item.welfareAllowance, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ເບີກສະຫວັດດີການ (Claims)</span><span className="font-mono">{formatCurrency(item.welfareClaims, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ໂບນັດ / ຄ່າດຸໝັ່ນ</span><span className="font-mono">{formatCurrency(item.bonusAmount, sym)}</span></div>
              <div className="flex justify-between border-t-2 border-slate-200 pt-2 font-bold text-[#1E3A8A]">
                <span>ລວມລາຍຮັບທັງໝົດ</span>
                <span className="font-mono">{formatCurrency(item.grossSalary, sym)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="bg-rose-700 px-3 py-2 font-bold text-white">ລາຍການຫັກ (Deductions)</div>
            <div className="divide-y divide-slate-100 p-3 space-y-1.5">
              <div className="flex justify-between pt-1"><span>ຫັກມາຊ້າ ({item.lateMinutes} ນາທີ)</span><span className="font-mono">{formatCurrency(item.lateDeduction, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ຫັກຂາດວຽກ / ລາບໍ່ຮັບເງິນເດືອນ</span><span className="font-mono">{formatCurrency(item.unpaidLeaveDeduction, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ປະກັນສັງຄົມ (SSO)</span><span className="font-mono">{formatCurrency(item.ssoDeduction, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ພາສີລາຍໄດ້ສ່ວນບຸກຄົນ</span><span className="font-mono">{formatCurrency(item.taxDeduction, sym)}</span></div>
              <div className="flex justify-between pt-1"><span>ລາຍການຫັກອື່ນໆ</span><span className="font-mono">{formatCurrency(item.otherDeduction, sym)}</span></div>
              <div className="flex justify-between border-t-2 border-slate-200 pt-2 font-bold text-rose-700">
                <span>ລວມລາຍການຫັກທັງໝົດ</span>
                <span className="font-mono">{formatCurrency(item.totalDeductions, sym)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-[#172554] px-6 py-4 text-white">
          <div>
            <p className="text-xs text-blue-200">ຍອດເງິນເດືອນຮັບສຸດທິ (NET PAY)</p>
            <p className="text-xs text-amber-300">ໂອນເຂົ້າບັນຊີ {item.employee.bankName ?? ""} {item.employee.bankAccount ?? ""}</p>
          </div>
          <p className="font-mono text-2xl font-bold text-amber-300">
            {formatCurrency(item.netSalary, sym)}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-10 text-center text-xs text-slate-600">
          <div>
            <p className="font-semibold">ຝ່າຍບຸກຄະລາກອນ / ການເງິນ</p>
            <div className="mt-10 border-t border-dotted border-slate-400 pt-1">(ລາຍເຊັນ)</div>
          </div>
          <div>
            <p className="font-semibold">ພະນັກງານຜູ້ຮັບເງິນ</p>
            <div className="mt-10 border-t border-dotted border-slate-400 pt-1">({item.employee.firstName} {item.employee.lastName})</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
