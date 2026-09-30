import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  useTimelines,
  useDeleteTimeline,
  useSaveTimeline,
} from "@/features/timeline/hooks/useTimelines";
import ListItemCard, { Field } from "@/components/shared/ListItemCard";
import CountBadge from "@/components/shared/CountBadge";
import ListEmpty from "@/components/shared/ListEmpty";
import { SkeletonList } from "@/components/shared/Skeleton";
import { inputClass } from "@/lib/formStyles";
import { formatTanggal } from "@/lib/format";

const KOSONG = {
  judul: "",
  tanggal_mulai: "",
  tanggal_selesai: "",
  keterangan: "",
  urutan: "",
};

/** API mengirim tanggal ISO ("2026-09-25T00:00:00.000000Z"); input date butuh "YYYY-MM-DD". */
const keTanggalInput = (nilai) => (nilai ? String(nilai).slice(0, 10) : "");

/** "1 Okt 2026 — 30 Nov 2026", atau hanya satu tanggal bila selesai kosong. */
const rentang = (mulai, selesai) => {
  if (!mulai && !selesai) return "Tanggal belum diisi";
  if (!selesai) return formatTanggal(mulai);
  if (!mulai) return formatTanggal(selesai);
  return `${formatTanggal(mulai)} — ${formatTanggal(selesai)}`;
};

/**
 * Panel panitia: kelola timeline/rundown kegiatan festival.
 * Perubahan langsung tampil di section "Timeline Kegiatan" pada beranda.
 *
 * Memakai pola LIHAT dulu, UBAH bila perlu (sama seperti Kontak WhatsApp) supaya
 * daftar tidak tampak seperti spreadsheet penuh input.
 */
export default function TimelineSettingsPage() {
  const { data, isLoading, isError } = useTimelines();
  const saveMutation = useSaveTimeline();
  const deleteMutation = useDeleteTimeline();

  const timelines = data?.data ?? [];
  const festival = data?.festival;

  const [edit, setEdit] = useState(null); // { key, item, persisted }

  const mulaiUbah = (item) =>
    setEdit({
      key: String(item.id),
      item: {
        ...item,
        tanggal_mulai: keTanggalInput(item.tanggal_mulai),
        tanggal_selesai: keTanggalInput(item.tanggal_selesai),
      },
      persisted: true,
    });

  const tambah = () =>
    setEdit({ key: `baru-${Date.now()}`, item: { ...KOSONG }, persisted: false });

  const setField = (field, value) =>
    setEdit((e) => (e ? { ...e, item: { ...e.item, [field]: value } } : e));

  const batal = () => setEdit(null);

  const handleSave = () => {
    if (!edit) return;

    const payload = {
      judul: edit.item.judul?.trim(),
      tanggal_mulai: edit.item.tanggal_mulai || null,
      tanggal_selesai: edit.item.tanggal_selesai || null,
      keterangan: edit.item.keterangan?.trim() || null,
      urutan:
        edit.item.urutan === "" ||
        edit.item.urutan === null ||
        edit.item.urutan === undefined
          ? null
          : Number(edit.item.urutan),
    };

    if (!payload.judul) return toast.error("Nama kegiatan wajib diisi.");

    if (
      payload.tanggal_mulai &&
      payload.tanggal_selesai &&
      payload.tanggal_selesai < payload.tanggal_mulai
    ) {
      return toast.error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
    }

    saveMutation.mutate(
      { id: edit.persisted ? Number(edit.key) : null, payload },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Tersimpan.");
          setEdit(null);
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

  const busy = saveMutation.isPending || deleteMutation.isPending;
  const jumlah = timelines.length + (edit && !edit.persisted ? 1 : 0);

  /* Form editor — dipakai bersama oleh mode "ubah" dan baris baru. */
  const editor = (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Field label="Nama Kegiatan" className="md:col-span-2">
        <input
          value={edit?.item.judul ?? ""}
          onChange={(e) => setField("judul", e.target.value)}
          placeholder="Technical Meeting"
          className={inputClass}
        />
      </Field>

      <Field label="Tanggal Mulai">
        <input
          type="date"
          value={edit?.item.tanggal_mulai ?? ""}
          onChange={(e) => setField("tanggal_mulai", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Tanggal Selesai">
        <input
          type="date"
          value={edit?.item.tanggal_selesai ?? ""}
          onChange={(e) => setField("tanggal_selesai", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Urutan" hint="Angka kecil tampil lebih atas.">
        <input
          type="number"
          min="0"
          max="999"
          value={edit?.item.urutan ?? ""}
          onChange={(e) => setField("urutan", e.target.value)}
          placeholder="1"
          className={inputClass}
        />
      </Field>

      <Field
        label="Keterangan (opsional)"
        className="md:col-span-2 lg:col-span-3"
      >
        <input
          value={edit?.item.keterangan ?? ""}
          onChange={(e) => setField("keterangan", e.target.value)}
          placeholder="Khusus Lomba Film: pemilihan 10 nominasi 1–9 Des…"
          className={inputClass}
        />
      </Field>
    </div>
  );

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
            Rundown yang tampil pada section <strong>Timeline Kegiatan</strong>{" "}
            di halaman beranda. Urutkan dengan kolom <strong>Urutan</strong>{" "}
            (kecil di atas). Perubahan langsung berlaku tanpa perlu deploy.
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
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25">
              <CalendarClock size={19} />
            </div>

            <div>
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-black text-slate-900">
                Daftar Kegiatan
                <CountBadge value={jumlah} satuan="kegiatan" />
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Klik <strong>Edit</strong> untuk mengubah satu kegiatan.
              </p>
            </div>
          </div>

          <button
            onClick={tambah}
            disabled={!!edit && !edit.persisted}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            <Plus size={15} />
            Tambah Kegiatan
          </button>
        </div>

        {isLoading ? (
          <SkeletonList rows={4} className="py-2" />
        ) : isError ? (
          <ListEmpty
            icon={CalendarClock}
            title="Gagal memuat timeline"
            description="Backend belum diperbarui (endpoint timeline belum ada). Deploy backend lalu muat ulang halaman ini."
          />
        ) : (
          <div className="space-y-3">
            {timelines.map((item, index) => (
              <ListItemCard
                key={item.id}
                editing={edit?.key === String(item.id)}
                saving={busy}
                editorTitle="Ubah kegiatan"
                badge={item.urutan ?? index + 1}
                title={item.judul}
                subtitle={item.keterangan}
                chips={
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                    Urutan {item.urutan ?? "—"}
                  </span>
                }
                meta={
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={12} className="text-emerald-600" />
                    {rentang(item.tanggal_mulai, item.tanggal_selesai)}
                  </span>
                }
                onEdit={() => mulaiUbah(item)}
                onDelete={() => handleDelete(item)}
                onSave={handleSave}
                onCancel={batal}
              >
                {editor}
              </ListItemCard>
            ))}

            {/* Baris baru (belum tersimpan) */}
            {edit && !edit.persisted ? (
              <ListItemCard
                editing
                saving={busy}
                editorTitle="Kegiatan baru"
                onSave={handleSave}
                onCancel={batal}
              >
                {editor}
              </ListItemCard>
            ) : null}

            {timelines.length === 0 && !edit ? (
              <ListEmpty
                icon={CalendarClock}
                title="Belum ada kegiatan"
                description='Klik "Tambah Kegiatan" untuk membuat baris pertama pada rundown beranda.'
                className="mt-0"
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
