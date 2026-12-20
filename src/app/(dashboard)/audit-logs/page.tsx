import { auth } from "@/lib/auth";
import { getActiveOrganization } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { Card, Badge } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/format";

export default async function AuditLogsPage() {
  const session = await auth();
  const org = await getActiveOrganization(session?.user?.organizationId);
  if (!org) return null;

  const logs = await prisma.auditLog.findMany({
    where: { OR: [{ organizationId: org.id }, { organizationId: null }] },
    include: { user: { select: { name: true, email: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#1E3A8A]">ປະຫວັດການໃຊ້ງານລະບົບ (Audit Logs)</h1>
        <p className="text-xs text-slate-500">
          ບັນທຶກທຸກການສ້າງ, ແກ້ໄຂ, ລຶບ, ສະແກນເຂົ້າ-ອອກ, ອະນຸມັດລາພັກ/ສະຫວັດດີການ ແລະ ຄິດໄລ່ເງິນເດືອນ
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#1E3A8A] text-white">
              <tr>
                <th className="px-4 py-2.5">ວັນ-ເວລາ</th>
                <th className="px-4 py-2.5">ຜູ້ດຳເນີນການ</th>
                <th className="px-4 py-2.5">ການກະທຳ (Action)</th>
                <th className="px-4 py-2.5">ຂໍ້ມູນ (Entity)</th>
                <th className="px-4 py-2.5">ລາຍລະອຽດ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {logs.map((l, i) => (
                <tr key={l.id} className={i % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                  <td className="px-4 py-2 font-mono">{formatDateTime(l.createdAt)}</td>
                  <td className="px-4 py-2 font-medium">{l.user?.name ?? l.user?.email ?? "System / Kiosk"}</td>
                  <td className="px-4 py-2"><Badge variant="info">{l.action}</Badge></td>
                  <td className="px-4 py-2 font-mono">{l.entity}</td>
                  <td className="px-4 py-2 font-mono text-[11px] text-slate-600 max-w-md truncate">
                    {l.details ? JSON.stringify(l.details) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
