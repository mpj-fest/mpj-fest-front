import { Loader2 } from "lucide-react";

/**
 * Tampilan loading STANDAR untuk seluruh halaman — spinner emerald konsisten
 * + label. Dipakai sebelum data muncul (replacement pola loading lama yang
 * berbeda-beda antar halaman).
 */
export default function LoadingState({
  label = "Memuat data…",
  className = "",
  compact = false,
}) {
  return (
    <div
      className={`flex w-full items-center justify-center ${
        compact ? "py-12" : "min-h-[50vh] py-16"
      } ${className}`}
    >
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-100">
          <Loader2
            size={24}
            className="animate-spin text-emerald-600"
          />
        </div>

        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
    </div>
  );
}
