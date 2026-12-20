import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/format";

export function OfficialPrintHeader({
  orgNameLo,
  orgAddressLo,
  orgPhone,
  title,
  subtitle,
}: {
  orgNameLo: string;
  orgAddressLo?: string | null;
  orgPhone?: string | null;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-5 border-b-2 border-[#1E3A8A] pb-4">
      <div className="text-center">
        <p className="text-sm font-bold text-slate-900">{siteConfig.laoHeader.republic}</p>
        <p className="text-xs font-medium text-slate-700">{siteConfig.laoHeader.motto}</p>
        <p className="mt-1 text-xs text-slate-400">────────── ❖ ──────────</p>
      </div>
      <div className="mt-3 flex items-start justify-between text-xs text-slate-700">
        <div>
          <p className="text-sm font-bold text-[#1E3A8A]">{orgNameLo}</p>
          {orgAddressLo && <p>{orgAddressLo}</p>}
          {orgPhone && <p>ໂທ: {orgPhone}</p>}
        </div>
        <div className="text-right">
          <p>ວັນທີພິມ: {formatDate(new Date())}</p>
        </div>
      </div>
      <div className="mt-3 text-center">
        <h1 className="text-lg font-bold text-[#1E3A8A]">{title}</h1>
        {subtitle && <p className="text-xs text-slate-600">{subtitle}</p>}
      </div>
    </div>
  );
}

export function OfficialPrintSignatures() {
  return (
    <div className="mt-10 grid grid-cols-3 gap-6 text-center text-xs text-slate-700">
      <div>
        <p className="font-semibold">ຜູ້ສ້າງລາຍງານ</p>
        <div className="mt-12 border-t border-dotted border-slate-400 pt-1">
          (ລາຍເຊັນ & ຊື່ແຈ້ງ)
        </div>
      </div>
      <div>
        <p className="font-semibold">ຫົວໜ້າຝ່າຍບຸກຄະລາກອນ (HR)</p>
        <div className="mt-12 border-t border-dotted border-slate-400 pt-1">
          (ລາຍເຊັນ & ຊື່ແຈ້ງ)
        </div>
      </div>
      <div>
        <p className="font-semibold">ຜູ້ອຳນວຍການ / ອະນຸມັດ</p>
        <div className="mt-12 border-t border-dotted border-slate-400 pt-1">
          (ລາຍເຊັນ & ປະທັບຕາ)
        </div>
      </div>
    </div>
  );
}
