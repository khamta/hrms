"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Download, Share, PlusSquare, WifiOff, X } from "lucide-react";
import { BASE_PATH, withBasePath } from "@/config/base-path";
import { Button, Modal } from "@/components/ui/primitives";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  isOnline: boolean;
  promptInstall: () => Promise<void>;
  openIosGuide: () => void;
}

const PwaContext = createContext<PwaContextValue>({
  canInstall: false,
  isInstalled: false,
  isIos: false,
  isOnline: true,
  promptInstall: async () => {},
  openIosGuide: () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(true);

  useEffect(() => {
    // Register service worker
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(withBasePath("/sw.js"), { scope: `${BASE_PATH}/` })
        .catch(() => {
          // ignore registration errors on unsupported environments
        });
    }

    // Detect standalone installed mode
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(standalone);

    // Detect iOS Safari
    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) &&
      !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

    // Dismiss state
    try {
      const dismissed =
        window.sessionStorage.getItem("hrms_pwa_banner_dismissed") === "1";
      setBannerDismissed(dismissed);
    } catch {
      setBannerDismissed(false);
    }

    setIsOnline(navigator.onLine);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIos) {
      setIosGuideOpen(true);
    }
  }, [deferredPrompt, isIos]);

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      window.sessionStorage.setItem("hrms_pwa_banner_dismissed", "1");
    } catch {
      // ignore
    }
  };

  const canInstall = !isInstalled && (Boolean(deferredPrompt) || isIos);

  return (
    <PwaContext.Provider
      value={{
        canInstall,
        isInstalled,
        isIos,
        isOnline,
        promptInstall,
        openIosGuide: () => setIosGuideOpen(true),
      }}
    >
      {!isOnline && (
        <div className="no-print sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          ຂາດການເຊື່ອມຕໍ່ອິນເຕີເນັດ — ກະລຸນາກວດສອບເນັດເພື່ອບັນທຶກຂໍ້ມູນ
        </div>
      )}

      {children}

      {/* Floating Mobile Install Banner (when installable and not dismissed) */}
      {canInstall && !bannerDismissed && (
        <div className="no-print fixed bottom-20 left-3 right-3 z-40 lg:hidden">
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-blue-200 bg-[#172554] p-3 text-white shadow-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={withBasePath("/icons/icon-192x192.png")}
                alt="HRMS"
                className="h-10 w-10 shrink-0 rounded-xl ring-1 ring-amber-400/50"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">ຕິດຕັ້ງແອັບ HRMS</p>
                <p className="truncate text-[11px] text-blue-200">
                  ເປີດໄວຈາກໜ້າຈໍໂທລະສັບ ຄືແອັບມືຖື
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button size="sm" variant="accent" onClick={promptInstall}>
                <Download className="h-3.5 w-3.5" /> ຕິດຕັ້ງ
              </Button>
              <button
                type="button"
                aria-label="Close"
                onClick={dismissBanner}
                className="rounded-lg p-1.5 text-blue-200 hover:bg-blue-900 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Safari Install Guide Modal */}
      <Modal
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        title="ຕິດຕັ້ງແອັບ HRMS ໃນ iPhone / iPad"
      >
        <div className="space-y-4 text-sm text-slate-700">
          <div className="flex items-center gap-3 rounded-xl bg-[#EFF6FF] p-3">
            <img
              src={withBasePath("/icons/icon-192x192.png")}
              alt="HRMS"
              className="h-12 w-12 rounded-xl shadow"
            />
            <div>
              <p className="font-bold text-[#1E3A8A]">HRMS Mobile App (PWA)</p>
              <p className="text-xs text-slate-600">
                ເພີ່ມໄອຄອນລົງໜ້າຈໍຫຼັກເພື່ອເປີດເຕັມຈໍໄດ້ທັນທີ
              </p>
            </div>
          </div>
          <ol className="space-y-3 text-xs sm:text-sm">
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                1
              </span>
              <span className="pt-0.5">
                ກົດປຸ່ມ{" "}
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-semibold">
                  <Share className="h-3.5 w-3.5 text-blue-600" /> Share
                </span>{" "}
                ຢູ່ແຖບດ້ານລຸ່ມຂອງ Safari
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                2
              </span>
              <span className="pt-0.5">
                ເລື່ອນລົງແລ້ວເລືອກ{" "}
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-semibold">
                  <PlusSquare className="h-3.5 w-3.5 text-[#1E3A8A]" /> Add to
                  Home Screen
                </span>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                3
              </span>
              <span className="pt-0.5">
                ກົດ <strong>Add</strong> — ໄອຄອນ HRMS ຈະປາກົດຢູ່ໜ້າຈໍຫຼັກທັນທີ!
              </span>
            </li>
          </ol>
          <div className="flex justify-end pt-2">
            <Button onClick={() => setIosGuideOpen(false)}>ເຂົ້າໃຈແລ້ວ</Button>
          </div>
        </div>
      </Modal>
    </PwaContext.Provider>
  );
}
