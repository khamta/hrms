"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { withBasePath } from "@/config/base-path";
import {
  QrCode,
  MapPin,
  Camera,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Clock,
  UserCheck,
  Radar,
  RefreshCw,
  Check,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Button,
  Card,
  Input,
  Label,
  Select,
  Badge,
} from "@/components/ui/primitives";
import { formatTime } from "@/lib/format";
import { evaluateScanZones, type GeoZone } from "@/lib/hrm-calc";

interface EmpOption {
  id: string;
  code: string;
  qrToken: string;
  firstName: string;
  lastName: string;
  department?: { name: string };
}

interface MyEmployee extends EmpOption {
  kioskPin: string;
  position?: { name: string };
  shift?: {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
  };
}

interface TodayRecord {
  id: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  checkInMethod: string | null;
  checkOutMethod: string | null;
  checkInZoneName: string | null;
  checkOutZoneName: string | null;
  status: string;
  lateMinutes: number;
  workedHours: string | number;
}

interface ScanZoneItem extends GeoZone {
  code: string;
  description?: string | null;
}

interface ScanResult {
  actionType: string;
  zoneName?: string | null;
  distanceM?: number | null;
  message: string;
  data?: {
    checkInAt: string | null;
    checkOutAt: string | null;
    status: string;
    lateMinutes: number;
    workedHours: string | number;
    employee: { code: string; firstName: string; lastName: string };
  };
}

type ScanMode = "QR_BARCODE" | "GPS_PHOTO" | "KIOSK_PIN";

const PREFERRED_MODE_KEY = "hrms_preferred_scan_mode";

export default function AttendanceScanPage() {
  const [mode, setMode] = useState<ScanMode>("GPS_PHOTO");
  const [nowStr, setNowStr] = useState("");
  const [userRole, setUserRole] = useState<"ADMIN" | "MANAGER" | "EMPLOYEE">("EMPLOYEE");
  const [myEmployee, setMyEmployee] = useState<MyEmployee | null>(null);
  const [todayRecord, setTodayRecord] = useState<TodayRecord | null>(null);
  const [scanZones, setScanZones] = useState<ScanZoneItem[]>([]);
  const [employees, setEmployees] = useState<EmpOption[]>([]);
  const [scanForOther, setScanForOther] = useState(false);
  const [contextLoading, setContextLoading] = useState(true);

  // Method A: QR / Employee Code
  const [qrInput, setQrInput] = useState("");
  // Method B: GPS (+ Optional Photo)
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // Method C: PIN
  const [kioskCode, setKioskCode] = useState("");
  const [kioskPin, setKioskPin] = useState("");

  const [action, setAction] = useState<"AUTO" | "CHECK_IN" | "CHECK_OUT">("AUTO");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");

  // Restore preferred scan method from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PREFERRED_MODE_KEY) as ScanMode | null;
      if (saved === "QR_BARCODE" || saved === "GPS_PHOTO" || saved === "KIOSK_PIN") {
        setMode(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const selectMode = (next: ScanMode) => {
    setMode(next);
    setError("");
    setResult(null);
    try {
      window.localStorage.setItem(PREFERRED_MODE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNowStr(
        d.toLocaleString("lo-LA", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const applySelfAutoFill = useCallback((emp: MyEmployee | null, fallbackList: EmpOption[]) => {
    if (emp) {
      setQrInput(emp.qrToken);
      setSelectedEmpId(emp.id);
      setKioskCode(emp.code);
      setKioskPin(emp.kioskPin);
    } else if (fallbackList[0]) {
      setQrInput(fallbackList[0].qrToken);
      setSelectedEmpId(fallbackList[0].id);
      setKioskCode(fallbackList[0].code);
    }
  }, []);

  const loadContext = useCallback(async () => {
    setContextLoading(true);
    try {
      const res = await fetch(withBasePath("/api/attendance/context"));
      const json = await res.json();
      if (json.user?.role) setUserRole(json.user.role);
      const emp: MyEmployee | null = json.myEmployee ?? null;
      const list: EmpOption[] = json.employees ?? [];
      setMyEmployee(emp);
      setTodayRecord(json.todayRecord ?? null);
      setScanZones(json.scanZones ?? []);
      setEmployees(list);
      applySelfAutoFill(emp, list);
    } finally {
      setContextLoading(false);
    }
  }, [applySelfAutoFill]);

  useEffect(() => {
    loadContext();
  }, [loadContext]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  useEffect(() => () => stopCamera(), []);

  const detectGps = useCallback(() => {
    setGpsStatus("ກຳລັງດຶງພິກັດ GPS...");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("ອຸປະກອນ/ບຣາວເຊີນີ້ບໍ່ຮອງຮັບ GPS");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus(
          `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} (±${Math.round(pos.coords.accuracy)}m)`
        );
        setGpsLoading(false);
      },
      () => {
        setGpsStatus("ບໍ່ສາມາດດຶງ GPS ໄດ້ — ກະລຸນາອະນຸຍາດສິດ Location ໃນບຣາວເຊີ");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // Automatically fetch GPS once when GPS mode is active
  useEffect(() => {
    if (mode === "GPS_PHOTO" && !coords && !gpsLoading) {
      detectGps();
    }
  }, [mode, coords, gpsLoading, detectGps]);

  const geoEval = useMemo(() => {
    if (!coords) return null;
    return evaluateScanZones(coords.lat, coords.lng, scanZones);
  }, [coords, scanZones]);

  const startCamera = async () => {
    setError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      fileInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      // Fallback to native mobile camera picker (works on HTTP/LAN too)
      fileInputRef.current?.click();
    }
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 480;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPhotoDataUrl(canvas.toDataURL("image/jpeg", 0.75));
          setError("");
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, 320, 240);
      setPhotoDataUrl(canvas.toDataURL("image/jpeg", 0.7));
      stopCamera();
    }
  };

  const handleToggleScanForOther = (checked: boolean) => {
    setScanForOther(checked);
    setError("");
    setResult(null);
    if (!checked) {
      applySelfAutoFill(myEmployee, employees);
    } else {
      setQrInput("");
      setKioskCode("");
      setKioskPin("");
    }
  };

  const submitScan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");
    setResult(null);

    if (mode === "GPS_PHOTO" && !photoDataUrl) {
      setError("ກະລຸນາຖ່າຍຮູບຢືນຢັນຕົວຕົນກ່ອນບັນທຶກການສະແກນແບບ GPS");
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        mode === "QR_BARCODE"
          ? {
              method: "QR_BARCODE",
              action,
              qrOrCode: qrInput,
              lat: coords?.lat ?? null,
              lng: coords?.lng ?? null,
            }
          : mode === "KIOSK_PIN"
            ? {
                method: "KIOSK_PIN",
                action,
                qrOrCode: kioskCode,
                kioskPin,
                lat: coords?.lat ?? null,
                lng: coords?.lng ?? null,
              }
            : {
                method: "GPS_PHOTO",
                action,
                employeeId: selectedEmpId || myEmployee?.id,
                lat: coords?.lat ?? null,
                lng: coords?.lng ?? null,
                photoDataUrl,
              };

      const res = await fetch(withBasePath("/api/attendance/scan"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "ສະແກນບໍ່ສຳເລັດ");
        return;
      }
      setResult(json);
      if (mode === "GPS_PHOTO") {
        setPhotoDataUrl(null);
      }

      // Refresh today's status; keep logged-in user's auto-filled code intact!
      if (!scanForOther && json.data) {
        setTodayRecord({
          id: json.data.id,
          checkInAt: json.data.checkInAt,
          checkOutAt: json.data.checkOutAt,
          checkInMethod: json.data.checkInMethod,
          checkOutMethod: json.data.checkOutMethod,
          checkInZoneName: json.data.checkInZoneName,
          checkOutZoneName: json.data.checkOutZoneName,
          status: json.data.status,
          lateMinutes: json.data.lateMinutes,
          workedHours: json.data.workedHours,
        });
      } else if (scanForOther) {
        setQrInput("");
        setKioskPin("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const canSwitchEmployee = userRole === "ADMIN" || userRole === "MANAGER";
  const nextAutoLabel = !todayRecord?.checkInAt
    ? "ກົດເພື່ອເຂົ້າວຽກ (Check-In)"
    : !todayRecord?.checkOutAt
      ? "ກົດເພື່ອອອກວຽກ (Check-Out)"
      : "ອັບເດດເວລາອອກວຽກ";

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E3A8A]">
            ສະແກນເຂົ້າ-ອອກວຽກ (Check-In / Check-Out)
          </h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
            <Clock className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
            {nowStr}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {userRole === "ADMIN" && (
            <Link
              href="/scan-zones"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A8A] bg-[#EFF6FF] px-3 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-100"
            >
              <Radar className="h-3.5 w-3.5 text-[#D97706]" />
              ກຳນົດພື້ນທີ່ສະແກນ
            </Link>
          )}
          <Link
            href="/kiosk"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 shadow-sm"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            ໂໝດ Kiosk
          </Link>
        </div>
      </div>

      {/* Logged-in Employee Auto-Filled Identity & Today Status Card */}
      <Card className="p-4 border-l-4 border-l-[#1E3A8A] bg-gradient-to-r from-[#EFF6FF]/90 via-white to-white">
        {contextLoading ? (
          <p className="text-xs text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນຜູ້ໃຊ້ທີ່ເຂົ້າລະບົບ...</p>
        ) : myEmployee ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] text-white shadow-sm">
                <UserCheck className="h-5 w-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-base text-slate-900">
                    {myEmployee.firstName} {myEmployee.lastName}
                  </span>
                  <Badge variant="info" className="font-mono">
                    {myEmployee.code}
                  </Badge>
                  <Badge variant="success">ໃສ່ລະຫັດອັດຕະໂນມັດ</Badge>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {myEmployee.department?.name ?? "-"}
                  {myEmployee.shift
                    ? ` · ກະ ${myEmployee.shift.startTime}-${myEmployee.shift.endTime}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs">
                <span className="text-slate-500">ເຂົ້າ: </span>
                <span className="font-mono font-bold text-emerald-700">
                  {formatTime(todayRecord?.checkInAt ?? null)}
                </span>
                <span className="mx-1.5 text-slate-300">|</span>
                <span className="text-slate-500">ອອກ: </span>
                <span className="font-mono font-bold text-[#1E3A8A]">
                  {formatTime(todayRecord?.checkOutAt ?? null)}
                </span>
              </div>
              {canSwitchEmployee && (
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scanForOther}
                    onChange={(e) => handleToggleScanForOther(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1E3A8A]"
                  />
                  <Users className="h-3.5 w-3.5 text-[#1E3A8A]" />
                  ສະແກນແທນຄົນອື່ນ
                </label>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-amber-700">
            ບັນຊີນີ້ຍັງບໍ່ໄດ້ຜູກກັບລະຫັດພະນັກງານ — ກະລຸນາເລືອກພະນັກງານ ຫຼື ໃສ່ລະຫັດດ້ານລຸ່ມ
          </p>
        )}
      </Card>

      {/* Clear 1-of-3 Choice Helper Banner */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-900">
        <Sparkles className="h-4 w-4 text-[#D97706] shrink-0" />
        <span>
          <strong>ເລືອກເຮັດພຽງ 1 ວິທີໃດກໍໄດ້</strong> (ບໍ່ຕ້ອງເຮັດຄົບທັງ 3 ຢ່າງ) — ລະບົບຈຳຜູ້ໃຊ້ທີ່ເຂົ້າລະບົບ ແລະ ໃສ່ລະຫັດໃຫ້ອັດຕະໂນມັດແລ້ວ
        </span>
      </div>

      {/* 3 Mutually-Exclusive Method Selector Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => selectMode("GPS_PHOTO")}
          className={`relative flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-3 rounded-xl border p-2.5 sm:p-4 text-center sm:text-left transition-all cursor-pointer ${
            mode === "GPS_PHOTO"
              ? "border-[#1E3A8A] bg-[#EFF6FF] shadow-sm ring-2 ring-[#1E3A8A]/20"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <div className="rounded-lg bg-emerald-600 p-2 sm:p-2.5 text-white shrink-0">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
              GPS + ຮູບ
            </p>
            <p className="hidden sm:block text-[11px] text-slate-500">
              ກວດພື້ນທີ່ສະແກນ + ບັງຄັບຖ່າຍຮູບ
            </p>
          </div>
          {mode === "GPS_PHOTO" && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1E3A8A] text-white">
              <Check className="h-2.5 w-2.5" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => selectMode("QR_BARCODE")}
          className={`relative flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-3 rounded-xl border p-2.5 sm:p-4 text-center sm:text-left transition-all cursor-pointer ${
            mode === "QR_BARCODE"
              ? "border-[#1E3A8A] bg-[#EFF6FF] shadow-sm ring-2 ring-[#1E3A8A]/20"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <div className="rounded-lg bg-[#1E3A8A] p-2 sm:p-2.5 text-white shrink-0">
            <QrCode className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
              QR / ລະຫັດ
            </p>
            <p className="hidden sm:block text-[11px] text-slate-500">
              ໃສ່ລະຫັດ QR ອັດຕະໂນມັດ
            </p>
          </div>
          {mode === "QR_BARCODE" && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1E3A8A] text-white">
              <Check className="h-2.5 w-2.5" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => selectMode("KIOSK_PIN")}
          className={`relative flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-3 rounded-xl border p-2.5 sm:p-4 text-center sm:text-left transition-all cursor-pointer ${
            mode === "KIOSK_PIN"
              ? "border-[#1E3A8A] bg-[#EFF6FF] shadow-sm ring-2 ring-[#1E3A8A]/20"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <div className="rounded-lg bg-[#D97706] p-2 sm:p-2.5 text-white shrink-0">
            <KeyRound className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
              ລະຫັດ PIN
            </p>
            <p className="hidden sm:block text-[11px] text-slate-500">
              ລະຫັດພະນັກງານ + PIN
            </p>
          </div>
          {mode === "KIOSK_PIN" && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1E3A8A] text-white">
              <Check className="h-2.5 w-2.5" />
            </span>
          )}
        </button>
      </div>

      {/* Main Action + Live Result Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-[#1E3A8A]">
              {mode === "GPS_PHOTO"
                ? "ເຊັກອິນດ້ວຍພິກັດ GPS (ພື້ນທີ່ສະແກນ)"
                : mode === "QR_BARCODE"
                  ? "ສະແກນ QR Code / ລະຫັດພະນັກງານ"
                  : "ບັນທຶກເວລາດ້ວຍລະຫັດ PIN"}
            </h2>
            <div className="flex items-center gap-1">
              {(["AUTO", "CHECK_IN", "CHECK_OUT"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAction(a)}
                  className={`flex-1 sm:flex-none rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    action === a
                      ? "bg-[#1E3A8A] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {a === "AUTO" ? "ອັດຕະໂນມັດ" : a === "CHECK_IN" ? "ເຂົ້າວຽກ" : "ອອກວຽກ"}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submitScan} className="space-y-4">
            {/* MODE: GPS (+ Optional Selfie) */}
            {mode === "GPS_PHOTO" && (
              <>
                {scanForOther && canSwitchEmployee && (
                  <div>
                    <Label>ເລືອກພະນັກງານ</Label>
                    <Select
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      required
                    >
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.code} — {e.firstName} {e.lastName}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      ພິກັດ GPS & ພື້ນທີ່ສະແກນ
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={detectGps}
                        disabled={gpsLoading}
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${gpsLoading ? "animate-spin" : ""}`}
                        />
                        {gpsLoading ? "ກຳລັງດຶງ..." : "ອັບເດດ GPS"}
                      </Button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 font-mono">
                    {gpsStatus || "ກຳລັງລໍຖ້າພິກັດ GPS..."}
                  </p>

                  {/* Live Geofence Match Feedback */}
                  {geoEval && scanZones.length > 0 && (
                    <div
                      className={`rounded-lg border px-3 py-2 text-xs font-medium flex items-center gap-2 ${
                        geoEval.allowed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      {geoEval.allowed ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>
                            ຢູ່ໃນພື້ນທີ່ສະແກນ: <strong>{geoEval.matchedZone?.name}</strong> (ຫ່າງ{" "}
                            {geoEval.distanceM}m / ອະນຸຍາດ {geoEval.matchedZone?.radiusM}m)
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          <span>
                            ຢູ່ນອກພື້ນທີ່ສະແກນ · ໃກ້ສຸດ: <strong>{geoEval.nearestZone?.name}</strong>{" "}
                            (ຫ່າງ {geoEval.distanceM}m / ອະນຸຍາດ {geoEval.nearestZone?.radiusM}m)
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Configured Scan Zones list */}
                  {scanZones.length > 0 && (
                    <div className="pt-1 border-t border-slate-200/80">
                      <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                        ພື້ນທີ່ສະແກນທີ່ Admin ອະນຸຍາດ ({scanZones.length}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {scanZones.map((z) => (
                          <span
                            key={z.id}
                            className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                          >
                            <Radar className="h-3 w-3 text-[#D97706]" />
                            {z.name} ({z.radiusM}m)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Required Selfie Section */}
                <div
                  className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${
                    photoDataUrl
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-amber-200 bg-amber-50/40"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Camera className="h-4 w-4 text-[#D97706]" />
                      ຖ່າຍຮູບຢືນຢັນຕົວຕົນ (Selfie)
                      <Badge variant={photoDataUrl ? "success" : "warning"}>
                        {photoDataUrl ? "ຖ່າຍແລ້ວ" : "ບັງຄັບ *"}
                      </Badge>
                    </span>
                    <div className="flex gap-2">
                      {!cameraOn ? (
                        <Button size="sm" variant="accent" onClick={startCamera}>
                          <Camera className="h-3.5 w-3.5" />
                          {photoDataUrl ? "ຖ່າຍຮູບໃໝ່" : "ເປີດກ້ອງຖ່າຍຮູບ"}
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" onClick={stopCamera}>
                            ຍົກເລີກ
                          </Button>
                          <Button size="sm" variant="accent" onClick={capturePhoto}>
                            ກົດຖ່າຍຮູບ
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  {!cameraOn && !photoDataUrl && (
                    <p className="text-xs text-amber-800">
                      ການສະແກນແບບ GPS ຕ້ອງຖ່າຍຮູບຢືນຢັນຕົວຕົນກ່ອນຈຶ່ງຈະບັນທຶກໄດ້
                    </p>
                  )}
                  {cameraOn && (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="mt-2 h-48 w-full rounded-lg bg-black object-cover"
                    />
                  )}
                  {photoDataUrl && (
                    <div className="flex items-center gap-3">
                      <img
                        src={photoDataUrl}
                        alt="Selfie"
                        className="h-20 w-24 rounded-lg object-cover border border-emerald-300 shadow-sm"
                      />
                      <div className="space-y-1">
                        <Badge variant="success">ຖ່າຍຮູບຢືນຢັນສຳເລັດ ✓</Badge>
                        <div>
                          <button
                            type="button"
                            onClick={() => setPhotoDataUrl(null)}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            ລຶບຮູບ
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* MODE: QR / Code */}
            {mode === "QR_BARCODE" && (
              <>
                <div>
                  <Label>
                    ລະຫັດ QR Token / ລະຫັດພະນັກງານ
                    {!scanForOther && myEmployee && (
                      <span className="ml-1.5 font-normal text-emerald-700">
                        (ໃສ່ອັດຕະໂນມັດຈາກຜູ້ໃຊ້ທີ່ເຂົ້າລະບົບ)
                      </span>
                    )}
                  </Label>
                  <Input
                    placeholder="ເຊັ່ນ: HRMS-QR-EMP001 ຫຼື EMP-001"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    readOnly={!scanForOther && Boolean(myEmployee)}
                    required
                  />
                </div>

                {scanForOther && canSwitchEmployee && employees.length > 0 && (
                  <div>
                    <Label>ເລືອກບັດພະນັກງານໄວ</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {employees.slice(0, 8).map((emp) => (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => setQrInput(emp.qrToken)}
                          className="rounded-lg border border-blue-200 bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-medium text-[#1E3A8A] hover:bg-blue-100 cursor-pointer"
                        >
                          {emp.code} ({emp.firstName})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* MODE: PIN */}
            {mode === "KIOSK_PIN" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label>
                    ລະຫັດພະນັກງານ
                    {!scanForOther && myEmployee && (
                      <span className="ml-1 font-normal text-emerald-700">(ອັດຕະໂນມັດ)</span>
                    )}
                  </Label>
                  <Input
                    placeholder="EMP-001"
                    value={kioskCode}
                    onChange={(e) => setKioskCode(e.target.value)}
                    readOnly={!scanForOther && Boolean(myEmployee)}
                    required
                  />
                </div>
                <div>
                  <Label>
                    ລະຫັດ PIN
                    {!scanForOther && myEmployee && (
                      <span className="ml-1 font-normal text-emerald-700">(ອັດຕະໂນມັດ)</span>
                    )}
                  </Label>
                  <Input
                    type="password"
                    inputMode="numeric"
                    placeholder="••••"
                    value={kioskPin}
                    onChange={(e) => setKioskPin(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full h-12 text-sm sm:text-base font-bold"
              disabled={submitting || (mode === "GPS_PHOTO" && !photoDataUrl)}
            >
              {submitting
                ? "ກຳລັງບັນທຶກ..."
                : mode === "GPS_PHOTO" && !photoDataUrl
                  ? "ກະລຸນາຖ່າຍຮູບຢືນຢັນກ່ອນບັນທຶກ"
                  : action === "CHECK_IN"
                    ? "ຢືນຢັນເຂົ້າວຽກ (Check-In)"
                    : action === "CHECK_OUT"
                      ? "ຢືນຢັນອອກວຽກ (Check-Out)"
                      : nextAutoLabel}
            </Button>
          </form>
        </Card>

        {/* Live Result Panel */}
        <Card className="lg:col-span-2 p-5 sm:p-6 flex flex-col justify-center">
          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-center space-y-2">
              <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
              <p className="font-bold text-rose-800">ບັນທຶກບໍ່ສຳເລັດ</p>
              <p className="text-xs text-rose-700">{error}</p>
            </div>
          ) : result ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <Badge variant={result.actionType === "CHECK_IN" ? "success" : "info"}>
                {result.actionType === "CHECK_IN"
                  ? "CHECK-IN (ເຂົ້າວຽກ)"
                  : "CHECK-OUT (ອອກວຽກ)"}
              </Badge>
              <p className="text-base font-bold text-slate-900">{result.message}</p>
              {result.zoneName && (
                <p className="text-xs font-medium text-emerald-800">
                  ພື້ນທີ່: {result.zoneName}
                  {result.distanceM != null ? ` (ຫ່າງ ${result.distanceM}m)` : ""}
                </p>
              )}
              {result.data && (
                <div className="rounded-lg bg-white p-3 text-left text-xs space-y-1 border border-emerald-200">
                  <p>
                    ລະຫັດ:{" "}
                    <span className="font-mono font-bold">
                      {result.data.employee.code}
                    </span>
                  </p>
                  <p>
                    ເຂົ້າວຽກ:{" "}
                    <span className="font-mono font-semibold">
                      {formatTime(result.data.checkInAt)}
                    </span>
                  </p>
                  <p>
                    ອອກວຽກ:{" "}
                    <span className="font-mono font-semibold">
                      {formatTime(result.data.checkOutAt)}
                    </span>
                  </p>
                  <p>
                    ສະຖານະ:{" "}
                    <span className="font-bold text-[#1E3A8A]">
                      {result.data.status}
                    </span>{" "}
                    {result.data.lateMinutes > 0
                      ? `(ມາຊ້າ ${result.data.lateMinutes} ນາທີ)`
                      : ""}
                  </p>
                  <p>
                    ຊົ່ວໂມງເຮັດວຽກ:{" "}
                    <span className="font-semibold">
                      {Number(result.data.workedHours)} ຊມ.
                    </span>
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-2 text-slate-400 py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">ພ້ອມບັນທຶກເວລາ</p>
              <p className="text-xs">
                ເລືອກວິທີໃດກໍໄດ້ພຽງ 1 ຢ່າງ ແລ້ວກົດປຸ່ມຢືນຢັນ — ລະບົບຄິດໄລ່ສະຖານະ ແລະ ຊົ່ວໂມງເຮັດວຽກໃຫ້ອັດຕະໂນມັດ
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
