import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  useTimelines,
  useDeleteTimeline,
  useSaveTimeline,
} from "@/features/timeline/hooks/useTimelines";

const KOSONG = {
  judul: "",
  tanggal_mulai: "",
  tanggal_selesai: "",
  keterangan: "",
  urutan: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500";

/** API mengirim tanggal ISO ("2026-09-25T00:00:00.000000Z"); input date butuh "YYYY-MM-DD". */
const keTanggalInput = (nilai) => (nilai ? String(nilai).slice(0, 10) : "");

/**
 * Panel panitia: kelola timeline/rundown kegiatan festival.
 * Perubahan langsung tampil di halaman beranda (section "Timeline Kegiatan").
 */
export default function TimelineSettingsPage() {
  const { data, isLoading, isError } = useTimelines();
  const saveMutation = useSaveTimeline();
  const deleteMutation = useDeleteTimeline();

  const [drafts, setDrafts] = useState({}); // kunci `baru-<ts>` utk baris belum tersimpan

  const timelines = data?.data ?? [];
  const festival = data?.festival;

  const handleSave = (key, item) => {
    const payload = {
      judul: item.judul?.trim(),
      tanggal_mulai: item.tanggal_mulai || null,
      tanggal_selesai: item.tanggal_selesai || null,
      keterangan: item.keterangan?.trim() || null,
      urutan:
        item.urutan === "" || item.urutan === null || item.urutan === undefined
          ? null
          : Number(item.urutan),
    };

    if (!payload.judul) return toast.error("Nama kegiatan wajib diisi.");

    if (
      payload.tanggal_mulai &&
      payload.tanggal_selesai &&
      payload.tanggal_selesai < payload.tanggal_mulai
    ) {
      return toast.error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
    }

    const isNew = String(key).startsWith("baru-");

    saveMutation.mutate(
      { id: isNew ? null : Number(key), payload },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Tersimpan.");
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
    if (!window.confirm(`Hapus kegiatan "${item.judul}" dari timeline?`)) return;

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
    setDrafts((d) => ({ ...d, [id]: { ...(d[id] || {}), [field]: value } }));

  const ubah = (persisted, key, field, value) =>
    persisted ? updateRow(key, field, value) : setDraft(key, field, value);

  const busy = saveMutation.isPending || deleteMutation.isPending;

  const rows = [
    ...timelines.map((t) => ({
      key: String(t.id),
      item: {
        ...t,
        tanggal_mulai: keTanggalInput(t.tanggal_mulai),
        tanggal_selesai: keTanggalInput(t.tanggal_selesai),
        ...(drafts[String(t.id)] || {}),
      },
      persisted: true,
    })),
    ...Object.entries(drafts)
      .filter(([key]) => key.startsWith("baru-"))
      .map(([key, item]) => ({ key, item, persisted: false })),
  ];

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
            <CalendarClock size={12} />
            Timeline Kegiatan
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Timeline Kegiatan Festival
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Rundown yang tampil pada section <strong>Timeline Kegiatan</strong> di
            halaman beranda. Urutkan dengan kolom <strong>Urutan</strong> (kecil di
            atas). Perubahan langsung berlaku tanpa perlu deploy.
            {festival?.nama ? (
              <>
                {" "}
                Sedang dikelola: <strong>{festival.nama}</strong>.
              </>
            ) : null}
          </p>
        </div>
      </div>

      {/* DAFTAR */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-black text-slate-900">
            Daftar Kegiatan ({rows.length})
          </h2>

          <button
            onClick={addNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Plus size={15} />
            Tambah Kegiatan
          </button>
        </div>

        {isLoading ? (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
            <Loader2 size={15} className="animate-spin" />
            Memuat timeline…
          </p>
        ) : isError ? (
          <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            Gagal memuat timeline (backend lama?) — deploy backend lalu muat
            ulang.
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            Belum ada kegiatan — klik &quot;Tambah Kegiatan&quot; untuk membuat
            baris pertama.
          </p>
        ) : (
          <div className="space-y-4">
            {rows.map(({ key, item, persisted }, index) => (
              <div
                key={key}
                className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-sm font-black text-green-700">
                    {index + 1}
                  </div>

                  <label className="flex min-w-[220px] flex-[2] flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-400">
                      Nama Kegiatan
                    </span>
                    <input
                      value={item.judul || ""}
                      onChange={(e) =>
                        ubah(persisted, key, "judul", e.target.value)
                      }
                      placeholder="Technical Meeting"
                      className={inputClass}
                    />
                  </label>

                  <label className="flex min-w-[150px] flex-1 flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-400">
                      Tanggal Mulai
                    </span>
                    <input
                      type="date"
                      value={item.tanggal_mulai || ""}
                      onChange={(e) =>
                        ubah(persisted, key, "tanggal_mulai", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className="flex min-w-[150px] flex-1 flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-400">
                      Tanggal Selesai
                    </span>
                    <input
                      type="date"
                      value={item.tanggal_selesai || ""}
                      onChange={(e) =>
                        ubah(persisted, key, "tanggal_selesai", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className="flex w-24 flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-400">
                      Urutan
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="999"
                      value={item.urutan ?? ""}
                      onChange={(e) =>
                        ubah(persisted, key, "urutan", e.target.value)
                      }
                      placeholder="1"
                      className={inputClass}
                    />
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

                <label className="mt-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-400">
                    Keterangan (opsional)
                  </span>
                  <input
                    value={item.keterangan || ""}
                    onChange={(e) =>
                      ubah(persisted, key, "keterangan", e.target.value)
                    }
                    placeholder="Khusus Lomba Film: pemilihan 10 nominasi 1–9 Des…"
                    className={inputClass}
                  />
                </label>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
