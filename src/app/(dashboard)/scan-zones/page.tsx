"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Crosshair,
  ExternalLink,
  CheckCircle2,
  Radar,
  Link2,
} from "lucide-react";
import {
  Button,
  Card,
  Input,
  Label,
  Modal,
  Textarea,
  Badge,
} from "@/components/ui/primitives";
import { withBasePath } from "@/config/base-path";
import { parseCoordinatesInput } from "@/lib/hrm-calc";

interface ScanZoneRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  latitude: number;
  longitude: number;
  radiusM: number;
  isActive: boolean;
}

const RADIUS_PRESETS = [50, 100, 200, 300, 500, 1000];

function buildOsmEmbedUrl(lat: number, lng: number) {
  const delta = 0.004;
  const bbox = `${(lng - delta).toFixed(6)},${(lat - delta).toFixed(6)},${(lng + delta).toFixed(6)},${(lat + delta).toFixed(6)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export default function ScanZonesPage() {
  const [zones, setZones] = useState<ScanZoneRow[]>([]);
  const [orgInfo, setOrgInfo] = useState<{
    nameLo: string;
    officeLat: number | null;
    officeLng: number | null;
    geofenceRadiusM: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg] = useState("");
  const [pasteInput, setPasteInput] = useState("");

  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    latitude: "",
    longitude: "",
    radiusM: 300,
    isActive: true,
  });

  const loadZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath("/api/scan-zones"));
      const json = await res.json();
      setZones(Array.isArray(json.data) ? json.data : []);
      if (json.organization) {
        setOrgInfo(json.organization);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  const openAdd = () => {
    const nextNum = String(zones.length + 1).padStart(2, "0");
    setForm({
      code: `ZONE-${nextNum}`,
      name: "",
      description: "",
      latitude: orgInfo?.officeLat != null ? String(orgInfo.officeLat) : "",
      longitude: orgInfo?.officeLng != null ? String(orgInfo.officeLng) : "",
      radiusM: orgInfo?.geofenceRadiusM || 300,
      isActive: true,
    });
    setEditingId(null);
    setError("");
    setGpsMsg("");
    setPasteInput("");
    setModalOpen(true);
  };

  const openEdit = (zone: ScanZoneRow) => {
    setForm({
      code: zone.code,
      name: zone.name,
      description: zone.description ?? "",
      latitude: String(zone.latitude),
      longitude: String(zone.longitude),
      radiusM: zone.radiusM,
      isActive: zone.isActive,
    });
    setEditingId(zone.id);
    setError("");
    setGpsMsg("");
    setPasteInput("");
    setModalOpen(true);
  };

  const useCurrentGps = () => {
    setGpsMsg("");
    if (!navigator.geolocation) {
      setGpsMsg("ອຸປະກອນນີ້ບໍ່ຮອງຮັບ GPS");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setGpsMsg(
          `ດຶງພິກັດສຳເລັດ (ຄວາມແມ່ນຍຳ ~${Math.round(pos.coords.accuracy)}m)`
        );
        setGpsLoading(false);
      },
      () => {
        setGpsMsg("ບໍ່ສາມາດດຶງ GPS ໄດ້ — ກະລຸນາອະນຸຍາດສິດ Location ຫຼື ວາງພິກັດເອງ");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePasteCoords = (val: string) => {
    setPasteInput(val);
    const parsed = parseCoordinatesInput(val);
    if (parsed) {
      setForm((prev) => ({
        ...prev,
        latitude: parsed.lat.toFixed(6),
        longitude: parsed.lng.toFixed(6),
      }));
      setGpsMsg(`ແຍກພິກັດສຳເລັດ: ${parsed.lat.toFixed(6)}, ${parsed.lng.toFixed(6)}`);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        code: form.code,
        name: form.name,
        description: form.description,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        radiusM: Number(form.radiusM),
        isActive: form.isActive,
      };
      const res = await fetch(withBasePath("/api/scan-zones"), {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "ບັນທຶກບໍ່ສຳເລັດ");
        return;
      }
      setModalOpen(false);
      await loadZones();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (zone: ScanZoneRow) => {
    await fetch(withBasePath("/api/scan-zones"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...zone, isActive: !zone.isActive }),
    });
    await loadZones();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ຢືນຢັນການລຶບພື້ນທີ່ສະແກນນີ້?")) return;
    const res = await fetch(withBasePath(`/api/scan-zones?id=${encodeURIComponent(id)}`), {
      method: "DELETE",
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(json.error ?? "ລຶບບໍ່ສຳເລັດ");
      return;
    }
    await loadZones();
  };

  const previewLat = form.latitude.trim() !== "" ? Number(form.latitude) : NaN;
  const previewLng = form.longitude.trim() !== "" ? Number(form.longitude) : NaN;
  const hasValidPreview =
    Number.isFinite(previewLat) &&
    Number.isFinite(previewLng) &&
    previewLat >= -90 &&
    previewLat <= 90 &&
    previewLng >= -180 &&
    previewLng <= 180;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E3A8A] flex items-center gap-2">
            <Radar className="h-5 w-5 text-[#D97706] shrink-0" />
            ກຳນົດພື້ນທີ່ສະແກນເຂົ້າ-ອອກວຽກ (Scan Zones)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin ສາມາດເພີ່ມ ຫຼື ແກ້ໄຂຈຸດພິກັດ GPS ແລະ ລັດສະໝີອະນຸຍາດສະແກນໄດ້ຫຼາຍພື້ນທີ່{" "}
            {orgInfo?.nameLo ? `· ${orgInfo.nameLo}` : ""}
          </p>
        </div>
        <Button onClick={openAdd} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          ເພີ່ມພື້ນທີ່ສະແກນໃໝ່
        </Button>
      </div>

      {/* Info Banner */}
      <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-3.5 text-xs text-[#1E3A8A] flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <span>
          ພະນັກງານທີ່ເຊັກອິນດ້ວຍ GPS ຈະຕ້ອງຢູ່ພາຍໃນລັດສະໝີຂອງຢ່າງໜ້ອຍ 1 ພື້ນທີ່ທີ່ເປີດໃຊ້ງານ
        </span>
        <Badge variant="info" className="w-fit">
          ເປີດໃຊ້ງານ {zones.filter((z) => z.isActive).length} / {zones.length} ພື້ນທີ່
        </Badge>
      </div>

      {/* Zone Cards Grid */}
      {loading ? (
        <Card className="p-8 text-center text-sm text-slate-400">ກຳລັງໂຫຼດຂໍ້ມູນພື້ນທີ່ສະແກນ...</Card>
      ) : zones.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <MapPin className="mx-auto h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">ຍັງບໍ່ໄດ້ກຳນົດພື້ນທີ່ສະແກນ</p>
          <p className="text-xs text-slate-500">
            ກົດປຸ່ມ “ເພີ່ມພື້ນທີ່ສະແກນໃໝ່” ເພື່ອກຳນົດພິກັດຫ້ອງການ, ສາຂາ ຫຼື ໜ້າງານ
          </p>
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> ເພີ່ມພື້ນທີ່ສະແກນທຳອິດ
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {zones.map((z) => (
            <Card
              key={z.id}
              className={`overflow-hidden flex flex-col border-t-4 ${
                z.isActive ? "border-t-emerald-600" : "border-t-slate-300 opacity-80"
              }`}
            >
              <div className="relative h-40 w-full bg-slate-100 border-b border-slate-200">
                <iframe
                  title={`Map ${z.name}`}
                  src={buildOsmEmbedUrl(z.latitude, z.longitude)}
                  className="h-full w-full border-0 pointer-events-none"
                  loading="lazy"
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <Badge variant={z.isActive ? "success" : "default"}>
                    {z.isActive ? "ເປີດໃຊ້ງານ" : "ປິດຊົ່ວຄາວ"}
                  </Badge>
                  <Badge variant="accent">ລັດສະໝີ {z.radiusM}m</Badge>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E3A8A]">{z.code}</span>
                    <a
                      href={`https://www.google.com/maps?q=${z.latitude},${z.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline"
                    >
                      Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{z.name}</h3>
                  {z.description && (
                    <p className="text-xs text-slate-500 line-clamp-2">{z.description}</p>
                  )}
                  <p className="font-mono text-[11px] text-slate-600 pt-1">
                    GPS: {z.latitude.toFixed(6)}, {z.longitude.toFixed(6)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Button
                    size="sm"
                    variant={z.isActive ? "secondary" : "success"}
                    onClick={() => handleToggleActive(z)}
                  >
                    {z.isActive ? "ປິດໃຊ້ງານ" : "ເປີດໃຊ້ງານ"}
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => openEdit(z)}>
                      <Pencil className="h-3.5 w-3.5 text-[#1E3A8A]" /> ແກ້ໄຂ
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(z.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "ແກ້ໄຂພື້ນທີ່ສະແກນ" : "ເພີ່ມພື້ນທີ່ສະແກນໃໝ່"}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label>ລະຫັດພື້ນທີ່ *</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ZONE-HQ"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Label>ຊື່ສະຖານທີ່ / ພື້ນທີ່ສະແກນ *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="ເຊັ່ນ: ສຳນັກງານໃຫຍ່, ສາຂາຕະຫຼາດເຊົ້າ, ໜ້າງານກໍ່ສ້າງ"
                required
              />
            </div>
          </div>

          {/* Quick GPS Tools */}
          <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-3.5 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-bold text-[#1E3A8A] flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#D97706]" />
                ກຳນົດຕຳແໜ່ງພິກັດ GPS
              </span>
              <Button
                type="button"
                size="sm"
                variant="accent"
                onClick={useCurrentGps}
                disabled={gpsLoading}
              >
                <Crosshair className="h-3.5 w-3.5" />
                {gpsLoading ? "ກຳລັງດຶງພິກັດ..." : "ໃຊ້ຕຳແໜ່ງ GPS ປັດຈຸບັນ"}
              </Button>
            </div>

            <div>
              <Label className="text-[11px] text-slate-600 flex items-center gap-1">
                <Link2 className="h-3 w-3" />
                ຫຼື ວາງລິ້ງ Google Maps / ພິກັດ (lat, lng) ເພື່ອດຶງຄ່າອັດຕະໂນມັດ
              </Label>
              <Input
                placeholder="ຕົວຢ່າງ: 17.9757, 102.6331 ຫຼື https://www.google.com/maps/@17.9757,102.6331,17z"
                value={pasteInput}
                onChange={(e) => handlePasteCoords(e.target.value)}
              />
            </div>

            {gpsMsg && (
              <p className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {gpsMsg}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Latitude *</Label>
                <Input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Longitude *</Label>
                <Input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          {/* Radius Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="mb-0">ລັດສະໝີອະນຸຍາດສະແກນ (ແມັດ) *</Label>
              <Badge variant="info">{form.radiusM} ແມັດ</Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {RADIUS_PRESETS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, radiusM: r })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                    form.radiusM === r
                      ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {r >= 1000 ? `${r / 1000} km` : `${r}m`}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 items-center">
              <input
                type="range"
                min={20}
                max={2000}
                step={10}
                value={Math.min(2000, form.radiusM)}
                onChange={(e) => setForm({ ...form, radiusM: Number(e.target.value) })}
                className="sm:col-span-2 accent-[#1E3A8A]"
              />
              <Input
                type="number"
                min={10}
                max={20000}
                value={form.radiusM}
                onChange={(e) => setForm({ ...form, radiusM: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          {/* Live Map Preview */}
          {hasValidPreview && (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <iframe
                title="Scan Zone Map Preview"
                src={buildOsmEmbedUrl(previewLat, previewLng)}
                className="h-44 w-full border-0"
              />
            </div>
          )}

          <div>
            <Label>ລາຍລະອຽດ / ໝາຍເຫດ</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="ເຊັ່ນ: ອາຄານ A ຊັ້ນ 1-3, ປະຕູທາງເຂົ້າຫຼັກ"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-[#1E3A8A]"
            />
            ເປີດໃຊ້ງານພື້ນທີ່ສະແກນນີ້
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ຍົກເລີກ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກພື້ນທີ່ສະແກນ"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
