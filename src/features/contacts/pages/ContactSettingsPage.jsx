import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  MessageCircle,
  Phone,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  useContacts,
  useDeleteContact,
  useSaveContact,
} from "@/features/contacts/hooks/useContacts";
import ListItemCard, { CopyButton, Field } from "@/components/shared/ListItemCard";
import CountBadge from "@/components/shared/CountBadge";
import ListEmpty from "@/components/shared/ListEmpty";
import { SkeletonList } from "@/components/shared/Skeleton";
import { inputClass } from "@/lib/formStyles";

const KOSONG = { label: "", note: "", wa_number: "", is_active: true };

/**
 * Kontak WhatsApp — "Daftar Nomor".
 *
 * Daftar memakai pola LIHAT dulu, UBAH bila perlu (ListItemCard): hanya satu
 * baris yang membuka form sehingga daftar tetap rapi walau kontaknya banyak.
 */
export default function ContactSettingsPage() {
  const { data: contacts = [], isLoading, isError } = useContacts();
  const saveMutation = useSaveContact();
  const deleteMutation = useDeleteContact();

  // Hanya satu baris yang sedang diubah: { key, item, persisted }
  const [edit, setEdit] = useState(null);

  const mulaiUbah = (item) =>
    setEdit({ key: String(item.id), item: { ...item }, persisted: true });

  const tambah = () =>
    setEdit({ key: `baru-${Date.now()}`, item: { ...KOSONG }, persisted: false });

  const setField = (field, value) =>
    setEdit((e) => (e ? { ...e, item: { ...e.item, [field]: value } } : e));

  const batal = () => setEdit(null);

  const handleSave = () => {
    if (!edit) return;

    const payload = {
      label: edit.item.label?.trim(),
      note: edit.item.note?.trim() || null,
      wa_number: edit.item.wa_number?.trim(),
      is_active: !!edit.item.is_active,
    };

    if (!payload.label) return toast.error("Nama kontak wajib diisi.");
    if (!payload.wa_number || !/^[0-9]+$/.test(payload.wa_number))
      return toast.error("Nomor WhatsApp harus angka (format 628…).");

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
    if (!window.confirm(`Hapus kontak "${item.label}"?`)) return;

    deleteMutation.mutate(item.id, {
      onSuccess: (res) => toast.success(res?.message || "Terhapus."),
      onError: (err) =>
        toast.error(err?.response?.data?.message || "Gagal menghapus."),
    });
  };

  const busy = saveMutation.isPending || deleteMutation.isPending;
  const jumlah = contacts.length + (edit && !edit.persisted ? 1 : 0);

  /* Form editor — dipakai bersama oleh mode "ubah" dan baris baru. */
  const editor = (
    <div className="grid gap-4 md:grid-cols-3">
      <Field label="Nama / Bagian">
        <input
          value={edit?.item.label ?? ""}
          onChange={(e) => setField("label", e.target.value)}
          placeholder="Admin Pusat"
          className={inputClass}
        />
      </Field>

      <Field label="Keterangan">
        <input
          value={edit?.item.note ?? ""}
          onChange={(e) => setField("note", e.target.value)}
          placeholder="Pendaftaran & pembayaran"
          className={inputClass}
        />
      </Field>

      <Field label="Nomor WhatsApp" hint="Awali dengan 62, tanpa tanda + atau spasi.">
        <input
          value={edit?.item.wa_number ?? ""}
          onChange={(e) => setField("wa_number", e.target.value)}
          placeholder="6281234567890"
          inputMode="numeric"
          className={inputClass}
        />
      </Field>

      <label className="flex cursor-pointer items-center gap-3 md:col-span-3">
        <button
          type="button"
          role="switch"
          aria-checked={!!edit?.item.is_active}
          onClick={() => setField("is_active", !edit?.item.is_active)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            edit?.item.is_active ? "bg-emerald-500" : "bg-slate-200"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              edit?.item.is_active ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>

        <span className="text-sm font-semibold text-slate-700">
          Tampilkan nomor ini pada tombol &quot;Hubungi Admin&quot;
        </span>
      </label>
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
            <MessageCircle size={12} />
            WhatsApp Contacts
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Kontak WhatsApp Admin
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Nomor yang muncul pada tombol melayang &quot;Hubungi Admin&quot;
            (kanan-bawah dashboard). Perubahan langsung berlaku untuk semua
            pengguna.
          </p>
        </div>
      </div>

      {/* DAFTAR */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25">
              <Phone size={19} />
            </div>

            <div>
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-black text-slate-900">
                Daftar Nomor
                <CountBadge value={jumlah} satuan="nomor" />
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Klik <strong>Edit</strong> untuk mengubah satu nomor — nomor lain
                tetap tampil rapi.
              </p>
            </div>
          </div>

          <button
            onClick={tambah}
            disabled={!!edit && !edit.persisted}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            <Plus size={15} />
            Tambah Nomor
          </button>
        </div>

        {isLoading ? (
          <SkeletonList rows={2} className="py-2" />
        ) : isError ? (
          <ListEmpty
            icon={MessageCircle}
            title="Gagal memuat kontak"
            description="Backend belum diperbarui (endpoint kontak belum ada). Deploy backend lalu muat ulang halaman ini."
          />
        ) : (
          <div className="space-y-3">
            {contacts.map((item) => (
              <ListItemCard
                key={item.id}
                editing={edit?.key === String(item.id)}
                saving={busy}
                editorTitle="Ubah kontak"
                badge={<Phone size={18} />}
                title={item.label}
                subtitle={item.note}
                status={{
                  label: item.is_active ? "Aktif" : "Nonaktif",
                  aktif: !!item.is_active,
                }}
                meta={
                  <>
                    <span className="inline-flex items-center gap-1.5 font-mono text-slate-700">
                      <Phone size={12} className="text-emerald-600" />
                      {item.wa_number}
                      <CopyButton value={item.wa_number} title="Salin nomor" />
                    </span>

                    <a
                      href={`https://wa.me/${item.wa_number}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                    >
                      <MessageCircle size={12} />
                      Uji chat
                    </a>
                  </>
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
                editorTitle="Kontak baru"
                onSave={handleSave}
                onCancel={batal}
              >
                {editor}
              </ListItemCard>
            ) : null}

            {contacts.length === 0 && !edit ? (
              <ListEmpty
                icon={MessageCircle}
                title="Belum ada nomor"
                description='Klik "Tambah Nomor" untuk membuat kontak pertama yang tampil di tombol "Hubungi Admin".'
                className="mt-0"
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
