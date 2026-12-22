"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { withBasePath } from "@/config/base-path";
import {
  Button,
  Card,
  Input,
  Label,
  Modal,
  Select,
  Textarea,
  Badge,
} from "@/components/ui/primitives";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "time" | "select" | "textarea" | "checkbox";
  required?: boolean;
  placeholder?: string;
  defaultValue?: string | number | boolean;
  options?: Array<{ value: string; label: string }>;
  colSpan?: 1 | 2;
}

export interface ColumnDef<T> {
  header: string;
  render: (row: T) => React.ReactNode;
}

export function MasterCrud<T extends { id: string }>({
  title,
  subtitle,
  endpoint,
  fields,
  columns,
  searchKeys,
  canEdit = true,
  transformForEdit,
  extraHeaderActions,
}: {
  title: string;
  subtitle?: string;
  endpoint: string;
  fields: FieldDef[];
  columns: ColumnDef<T>[];
  searchKeys: Array<keyof T>;
  canEdit?: boolean;
  transformForEdit?: (row: T) => Record<string, unknown>;
  extraHeaderActions?: React.ReactNode;
}) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath(endpoint));
      const json = await res.json();
      setRows(Array.isArray(json.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      initial[f.name] =
        f.defaultValue !== undefined
          ? f.defaultValue
          : f.type === "checkbox"
            ? true
            : "";
    }
    setForm(initial);
    setEditingId(null);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: T) => {
    const initial = transformForEdit
      ? transformForEdit(row)
      : ({ ...row } as Record<string, unknown>);
    setForm(initial);
    setEditingId(row.id);
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const method = editingId ? "PUT" : "POST";
      const payload = editingId ? { id: editingId, ...form } : form;
      const res = await fetch(withBasePath(endpoint), {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "ບັນທຶກບໍ່ສຳເລັດ");
        return;
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ຢືນຢັນການລຶບຂໍ້ມູນລາຍການນີ້?")) return;
    const res = await fetch(withBasePath(`${endpoint}?id=${encodeURIComponent(id)}`), {
      method: "DELETE",
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(json.error ?? "ບໍ່ສາມາດລຶບຂໍ້ມູນນີ້ໄດ້ (ອາດມີຂໍ້ມູນອ້າງອີງຢູ່)");
      return;
    }
    await loadData();
  };

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return searchKeys.some((k) =>
      String(r[k] ?? "")
        .toLowerCase()
        .includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E3A8A]">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {extraHeaderActions}
          {canEdit && (
            <Button onClick={openAdd} className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              ເພີ່ມໃໝ່
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 bg-slate-50 px-3 sm:px-4 py-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="ຄົ້ນຫາ..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Badge variant="info" className="w-fit">ທັງໝົດ {filtered.length} ລາຍການ</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1E3A8A] text-white text-xs">
              <tr>
                {columns.map((c, idx) => (
                  <th key={idx} className="border-r border-blue-800/40 px-4 py-2.5 font-semibold last:border-r-0">
                    {c.header}
                  </th>
                ))}
                {canEdit && <th className="px-4 py-2.5 text-right font-semibold">ຈັດການ</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + (canEdit ? 1 : 0)} className="px-4 py-8 text-center text-slate-400">
                    ກຳລັງໂຫຼດ...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (canEdit ? 1 : 0)} className="px-4 py-8 text-center text-slate-400">
                    ຍັງບໍ່ມີຂໍ້ມູນ
                  </td>
                </tr>
              ) : (
                filtered.map((row, rIdx) => (
                  <tr
                    key={row.id}
                    className={rIdx % 2 === 1 ? "bg-slate-50/70 hover:bg-blue-50/40" : "bg-white hover:bg-blue-50/40"}
                  >
                    {columns.map((c, cIdx) => (
                      <td key={cIdx} className="border-r border-slate-100 px-4 py-2.5 last:border-r-0">
                        {c.render(row)}
                      </td>
                    ))}
                    {canEdit && (
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
                            <Pencil className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `ແກ້ໄຂ: ${title}` : `ເພີ່ມໃໝ່: ${title}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.colSpan === 2 ? "sm:col-span-2" : ""}>
                {f.type === "checkbox" ? (
                  <label className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[f.name])}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 accent-[#1E3A8A]"
                    />
                    {f.label}
                  </label>
                ) : (
                  <>
                    <Label>{f.label}{f.required ? " *" : ""}</Label>
                    {f.type === "select" ? (
                      <Select
                        required={f.required}
                        value={String(form[f.name] ?? "")}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      >
                        <option value="">-- ເລືອກ --</option>
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    ) : f.type === "textarea" ? (
                      <Textarea
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(form[f.name] ?? "")}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      />
                    ) : (
                      <Input
                        type={f.type ?? "text"}
                        step={f.type === "number" ? "any" : undefined}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(form[f.name] ?? "")}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ຍົກເລີກ
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກ"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
