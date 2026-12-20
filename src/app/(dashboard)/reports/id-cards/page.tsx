import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { getActiveOrganization } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { PrintButton } from "@/components/print/print-button";

export default async function EmployeeIdCardsPage() {
  const session = await auth();
  const org = await getActiveOrganization(session?.user?.organizationId);
  if (!org) return null;

  const isEmp = session?.user?.role === "EMPLOYEE" && session?.user?.employeeId;

  const employees = await prisma.employee.findMany({
    where: {
      organizationId: org.id,
      status: "ACTIVE",
      ...(isEmp ? { id: session!.user.employeeId! } : {}),
    },
    include: { department: true, position: true },
    orderBy: { code: "asc" },
  });

  const cards = await Promise.all(
    employees.map(async (emp) => ({
      emp,
      qrDataUrl: await QRCode.toDataURL(emp.qrToken, {
        width: 140,
        margin: 1,
        color: { dark: "#172554", light: "#FFFFFF" },
      }),
    }))
  );

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A8A]">
            ບັດປະຈຳຕົວພະນັກງານພ້ອມ QR Code (Employee ID Cards)
          </h1>
          <p className="text-xs text-slate-500">
            ໃຊ້ສະແກນເຂົ້າ-ອອກວຽກຜ່ານໜ້າຈໍ Attendance Scan ຫຼື Kiosk ໜ້າຫ້ອງການໄດ້ທັນທີ
          </p>
        </div>
        <PrintButton label="ພິມບັດພະນັກງານທັງໝົດ" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ emp, qrDataUrl }) => (
          <div
            key={emp.id}
            className="break-inside-avoid overflow-hidden rounded-2xl border-2 border-[#1E3A8A] bg-white shadow-md"
          >
            <div className="bg-[#172554] px-4 py-3 text-white border-b-4 border-[#D97706]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                EMPLOYEE ID CARD
              </p>
              <p className="truncate text-sm font-bold">{org.nameLo}</p>
              <p className="truncate text-[10px] text-blue-200">{org.nameEn}</p>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0 space-y-1 text-xs">
                <p className="font-mono text-sm font-extrabold text-[#1E3A8A]">{emp.code}</p>
                <p className="text-base font-bold text-slate-900 truncate">
                  {emp.firstName} {emp.lastName}
                </p>
                <p className="font-medium text-slate-700 truncate">{emp.position.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{emp.department.name}</p>
                <p className="pt-1 font-mono text-[10px] text-slate-400">QR: {emp.qrToken}</p>
              </div>
              <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
                <img src={qrDataUrl} alt={`QR ${emp.code}`} className="h-24 w-24" />
              </div>
            </div>

            <div className="bg-[#EFF6FF] px-4 py-2 text-[10px] text-[#1E3A8A] flex justify-between font-medium">
              <span>ໂທ: {org.phone ?? "-"}</span>
              <span>HRMS VERIFIED</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
