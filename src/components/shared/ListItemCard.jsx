import { useState } from "react";
import { Check, Copy, Loader2, Pencil, Trash2, X } from "lucide-react";

/**
 * Kartu satu baris untuk halaman pengaturan berbentuk daftar.
 *
 * Pola lama: SETIAP baris selalu menampilkan semua input sekaligus, sehingga
 * daftar 2–3 item sudah terlihat seperti spreadsheet yang penuh & label
 * berulang-ulang. Pola baru:
 *   - MODE LIHAT  → ringkas: badge, judul, keterangan, info, chip status, aksi
 *   - MODE UBAH   → form menggantikan tampilan, tombol "Batal"/"Simpan" jelas
 * Hanya satu baris yang diubah dalam satu waktu.
 */
export default function ListItemCard({
  badge,
  title,
  subtitle,
  meta,
  status,
  chips,
  editing = false,
  saving = false,
  editorTitle = "Ubah data",
  onEdit,
  onDelete,
  onSave,
  onCancel,
  canEdit = true,
  canDelete = true,
  children,
}) {
  if (editing) {
    return (
      <div className="rounded-2xl border-2 border-emerald-300 bg-white p-5 shadow-[0_18px_40px_rgba(42,125,75,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-black text-slate-900">{editorTitle}</p>

          {saving ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Loader2 size={13} className="animate-spin" />
              Menyimpan…
            </span>
          ) : null}
        </div>

        <div className="mt-4">{children}</div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            <X size={15} />
            Batal
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <Check size={15} />
            Simpan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:shadow-[0_12px_30px_rgba(42,125,75,0.08)]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 text-base font-black text-emerald-700">
        {badge}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-[15px] font-bold text-slate-900">{title}</p>

          {status ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                status.aktif
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  status.aktif ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {status.label}
            </span>
          ) : null}

          {chips}
        </div>

        {subtitle ? (
          <p className="mt-0.5 truncate text-sm text-slate-500">{subtitle}</p>
        ) : null}

        {meta ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600">
            {meta}
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {canEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 min-h-11 px-3.5 text-xs font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <Pencil size={13} />
            Edit
          </button>
        ) : null}

        {canDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 min-h-11 px-3.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={13} />
            Hapus
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Label + field dengan gaya seragam. */
export function Field({ label, hint, className = "", children }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600">
        {label}
      </span>
      {children}
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

/** Tombol salin kecil untuk nomor WA / rekening. */
export function CopyButton({ value, title = "Salin" }) {
  const [tersalin, setTersalin] = useState(false);

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(String(value ?? ""));
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      // Clipboard tidak tersedia (mis. konteks non-HTTPS) — angka tetap terlihat,
      // jadi tidak perlu mengganggu pengguna dengan error.
    }
  };

  return (
    <button
      type="button"
      onClick={salin}
      title={title}
      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-slate-500 transition hover:bg-slate-100 hover:text-emerald-700"
    >
      {tersalin ? <Check size={11} /> : <Copy size={11} />}
      {tersalin ? "Tersalin" : "Salin"}
    </button>
  );
}
