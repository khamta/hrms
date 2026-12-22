"use client";

import { WifiOff, RefreshCw } from "lucide-react";
import { withBasePath } from "@/config/base-path";
import { Button, Card } from "@/components/ui/primitives";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-slate-900 p-4">
      <Card className="w-full max-w-sm p-6 text-center space-y-4 shadow-2xl">
        <div className="mx-auto h-16 w-16 overflow-hidden rounded-2xl shadow-md ring-2 ring-amber-400/50">
          <img
            src={withBasePath("/icons/icon-192x192.png")}
            alt="HRMS"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          <WifiOff className="h-3.5 w-3.5" />
          ບໍ່ມີການເຊື່ອມຕໍ່ອິນເຕີເນັດ (Offline)
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-bold text-[#1E3A8A]">HRMS ຢູ່ໃນໂໝດ Offline</h1>
          <p className="text-xs text-slate-600">
            ກະລຸນາກວດສອບການເຊື່ອມຕໍ່ Wi-Fi ຫຼື ເນັດມືຖື ແລ້ວກົດລອງໃໝ່ອີກຄັ້ງ
          </p>
        </div>
        <Button
          size="lg"
          className="w-full"
          onClick={() => window.location.reload()}
        >
          <RefreshCw className="h-4 w-4" />
          ລອງເຊື່ອມຕໍ່ໃໝ່
        </Button>
      </Card>
    </div>
  );
}
