import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  useContacts,
  useDeleteContact,
  useSaveContact,
} from "@/features/contacts/hooks/useContacts";

const KOSONG = { label: "", note: "", wa_number: "", is_active: true };

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500";

export default function ContactSettingsPage() {
  const { data: contacts = [], isLoading, isError } = useContacts();
  const saveMutation = useSaveContact();
  const deleteMutation = useDeleteContact();

  const [drafts, setDrafts] = useState({}); // id 'baru-{n}' utk baris belum tersimpan

  const handleSave = (key, item) => {
    const payload = {
      label: item.label?.trim(),
      note: item.note?.trim() || null,
      wa_number: item.wa_number?.trim(),
      is_active: item.is_active,
    };

    if (!payload.label) return toast.error("Nama kontak wajib diisi.");
    if (!payload.wa_number || !/^[0-9]+$/.test(payload.wa_number))
      return toast.error("Nomor WhatsApp harus angka (format 628…).");

    const isNew = String(key).startsWith("baru-");

    saveMutation.mutate(
      { id: isNew ? null : Number(key), payload },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Tersimpan.");
          // Bersihkan draft lokal; daftar di-refetch dari server
          setDrafts((d) => {
            const next = { ...d };
            delete next[key];
            return next;
          });
        },
        onError: (err) =>
          toast.error(err?.response?.data?.message || "Gagal menyimpan."),
      },
    );
  };

  const handleDelete = (item) => {
    if (!window.confirm(`Hapus kontak "${item.label}"?`)) return;

    deleteMutation.mutate(item.id, {
      onSuccess: (res) => toast.success(res?.message || "Terhapus."),
      onError: (err) =>
        toast.error(err?.response?.data?.message || "Gagal menghapus."),
    });
  };

  const addNew = () => {
    const key = `baru-${Date.now()}`;
    setDrafts((d) => ({ ...d, [key]: { ...KOSONG } }));
  };

  const setDraft = (key, field, value) =>
    setDrafts((d) => ({ ...d, [key]: { ...d[key], [field]: value } }));

  const updateRow = (id, field, value) =>
    setDrafts((d) => ({
      ...d,
      [id]: {
        ...(d[id] || {}),
        [field]: value,
      },
    }));

  const busy =
    saveMutation.isPending || deleteMutation.isPending;

  const rows = [
    ...contacts.map((c) => ({
      key: String(c.id),
      item: { ...c, ...(drafts[String(c.id)] || {}) },
      persisted: true,
    })),
    ...Object.entries(drafts).map(([key, item]) => ({
      key,
      item,
      persisted: false,
    })),
  ].filter((r) => !(r.persisted === false && !String(r.key).startsWith("baru-")));

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <Link
            to="/super-admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Kembali ke Dashboard
          </Link>

          <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <MessageCircle size={12} />
            WhatsApp Contacts
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Kontak WhatsApp Admin
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Nomor yang muncul pada tombol melayang "Hubungi Admin" (kanan-bawah
            dashboard). Perubahan langsung berlaku untuk semua pengguna.
          </p>
        </div>
      </div>

      {/* LIST */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-black text-slate-900">
            Daftar Nomor ({rows.length})
          </h2>

          <button
            onClick={addNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Plus size={15} />
            Tambah Nomor
          </button>
        </div>

        {isLoading ? (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
            <Loader2 size={15} className="animate-spin" />
            Memuat kontak…
          </p>
        ) : isError ? (
          <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            Gagal memuat kontak (backend lama?) — deploy backend lalu muat
            ulang.
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            Belum ada nomor — klik "Tambah Nomor" untuk membuat kontak pertama.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map(({ key, item, persisted }) => (
              <div
                key={key}
                className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-600">
                  <Phone size={18} />
                </div>

                <div className="flex min-w-[150px] flex-1 flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-400">
                    Nama / Bagian
                  </span>
                  <input
                    value={item.label}
                    onChange={(e) =>
                      persisted
                        ? updateRow(key, "label", e.target.value)
                        : setDraft(key, "label", e.target.value)
                    }
                    placeholder="Admin Pusat"
                    className={inputClass}
                  />
                </div>

                <div className="flex min-w-[150px] flex-1 flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-400">
                    Keterangan
                  </span>
                  <input
                    value={item.note || ""}
                    onChange={(e) =>
                      persisted
                        ? updateRow(key, "note", e.target.value)
                        : setDraft(key, "note", e.target.value)
                    }
                    placeholder="Pendaftaran & pembayaran"
                    className={inputClass}
                  />
                </div>

                <div className="flex min-w-[150px] flex-1 flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-400">
                    Nomor WhatsApp (628…)
                  </span>
                  <input
                    value={item.wa_number || ""}
                    onChange={(e) =>
                      persisted
                        ? updateRow(key, "wa_number", e.target.value)
                        : setDraft(key, "wa_number", e.target.value)
                    }
                    placeholder="6281234567890"
                    className={inputClass}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-xs font-semibold text-slate-500">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!item.is_active}
                    onClick={() =>
                      persisted
                        ? updateRow(key, "is_active", !item.is_active)
                        : setDraft(key, "is_active", !item.is_active)
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      item.is_active ? "bg-green-500" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        item.is_active ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </button>
                  Aktif
                </label>

                <div className="flex gap-2 pb-1">
                  <button
                    onClick={() => handleSave(key, item)}
                    disabled={busy}
                    title="Simpan"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Save size={16} />
                  </button>

                  {persisted ? (
                    <button
                      onClick={() => handleDelete(item)}
                      disabled={busy}
                      title="Hapus"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        setDrafts((d) => {
                          const next = { ...d };
                          delete next[key];
                          return next;
                        })
                      }
                      title="Batal"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:bg-slate-50"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
