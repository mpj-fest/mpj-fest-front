import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Kepala halaman dashboard: judul, satu kalimat penjelas, dan aksi utama.
 *
 * Sengaja ringkas supaya isi halaman langsung terlihat di HP. Motif bintang di
 * tepi kanan sama dengan motif halaman depan MPJ Fest.
 */
export default function PageHeader({
  title,
  description,
  backTo,
  backLabel = "Kembali",
  backRelative = "route",
  onBack,
  actions,
  children,
}) {
  const kelasKembali =
    "-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-slate-600 transition hover:text-green-700";

  return (
    <header className="page-header rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
      {backTo ? (
        <Link to={backTo} relative={backRelative} className={kelasKembali}>
          <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
        </Link>
      ) : onBack ? (
        <button type="button" onClick={onBack} className={kelasKembali}>
          <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
        </button>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h1>

          {description ? (
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {children}
    </header>
  );
}
