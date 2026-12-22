"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, QrCode, KeyRound, ArrowLeft } from "lucide-react";
import { Button, Card, Input, Label, Badge } from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { formatTime } from "@/lib/format";

export default function KioskPage() {
  const [tab, setTab] = useState<"QR_BARCODE" | "KIOSK_PIN">("QR_BARCODE");
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; detail?: string } | null>(null);

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString("en-GB", { hour12: false }));
      setDateStr(d.toLocaleDateString("lo-LA", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(withBasePath("/api/attendance/scan"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          tab === "QR_BARCODE"
            ? { method: "QR_BARCODE", action: "AUTO", qrOrCode: code }
            : { method: "KIOSK_PIN", action: "AUTO", qrOrCode: code, kioskPin: pin }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: json.error ?? "ສະແກນບໍ່ສຳເລັດ" });
      } else {
        setFeedback({
          ok: true,
          text: json.message,
          detail: `ເຂົ້າ: ${formatTime(json.data?.checkInAt)} | ອອກ: ${formatTime(json.data?.checkOutAt)} | ສະຖານະ: ${json.data?.status}`,
        });
        setCode("");
        setPin("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-slate-900 text-white p-4 sm:p-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl space-y-4 sm:space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-1 ring-amber-400/50 shadow">
              <img src={withBasePath("/icons/icon-192x192.png")} alt="HRMS" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">HRMS ATTENDANCE KIOSK</p>
              <p className="text-xs text-blue-200 truncate">ຈຸດສະແກນເຂົ້າ-ອອກວຽກໜ້າຫ້ອງການ</p>
            </div>
          </div>
          <Link href="/login" className="inline-flex items-center gap-1 text-xs text-blue-200 hover:text-white shrink-0">
            <ArrowLeft className="h-3.5 w-3.5" /> ເຂົ້າລະບົບ
          </Link>
        </div>

        <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-5 sm:p-6 text-center">
          <p className="font-mono text-4xl sm:text-5xl font-bold tracking-wider text-amber-300">{timeStr}</p>
          <p className="mt-1 text-xs sm:text-sm text-blue-100">{dateStr}</p>
        </div>

        <Card className="p-4 sm:p-6 text-slate-900 space-y-4 shadow-2xl">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTab("QR_BARCODE")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-2 text-xs sm:text-sm font-bold cursor-pointer ${
                tab === "QR_BARCODE" ? "bg-[#1E3A8A] text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              <QrCode className="h-4 w-4 shrink-0" /> QR / Barcode
            </button>
            <button
              type="button"
              onClick={() => setTab("KIOSK_PIN")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-2 text-xs sm:text-sm font-bold cursor-pointer ${
                tab === "KIOSK_PIN" ? "bg-[#1E3A8A] text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              <KeyRound className="h-4 w-4 shrink-0" /> ລະຫັດ + PIN
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{tab === "QR_BARCODE" ? "ສະແກນ QR Token ຫຼື ໃສ່ລະຫັດພະນັກງານ" : "ລະຫັດພະນັກງານ"}</Label>
              <Input
                autoFocus
                placeholder="EMP-001 ຫຼື HRMS-QR-EMP001"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            {tab === "KIOSK_PIN" && (
              <div>
                <Label>ລະຫັດ PIN (4-6 ຫຼັກ)</Label>
                <Input
                  type="password"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  required
                />
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກເວລາເຂົ້າ / ອອກວຽກ"}
            </Button>
          </form>

          {feedback && (
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                feedback.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs space-y-1">
                <p className="font-bold text-sm">{feedback.text}</p>
                {feedback.detail && <Badge variant="info">{feedback.detail}</Badge>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
