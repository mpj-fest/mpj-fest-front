import { Link } from "react-router-dom";
import { ArrowRight, Inbox } from "lucide-react";

/**
 * Empty state untuk daftar/tabel DI DALAM dashboard (bukan halaman penuh).
 *
 * Sebelumnya setiap halaman menulis blok "Belum ada …" sendiri-sendiri dengan
 * gaya berbeda. Pakai komponen ini agar konsisten: ikon di lingkaran lembut +
 * judul + penjelasan + aksi opsional (pola Linear/Vercel).
 */
export default function ListEmpty({
  icon: Icon = Inbox,
  title = "Belum ada data",
  description,
  actionTo,
  actionLabel,
  children,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 px-6 py-14 text-center ${className}`}
    >
      {Icon ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-100">
          <Icon size={24} />
        </div>
      ) : null}

      <p className="mt-4 font-bold text-slate-800">{title}</p>

      {description ? (
        <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      ) : null}

      {actionTo ? (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          {actionLabel || "Tambah data"}
          <ArrowRight size={15} />
        </Link>
      ) : null}

      {children}
    </div>
  );
}
