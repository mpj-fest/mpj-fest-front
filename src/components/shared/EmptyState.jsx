import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Empty state cantik & konsisten (halaman publik).
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  backTo,
  backLabel,
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-yellow-50 px-4">
      <div className="w-full max-w-md rounded-[32px] border border-white/70 bg-white/85 p-10 text-center shadow-[0_24px_70px_rgba(15,23,42,0.10)] backdrop-blur-xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-green-100 via-emerald-50 to-yellow-50 ring-1 ring-green-100">
          <Icon size={36} className="text-green-500" />
        </div>

        <h1 className="mt-6 text-2xl font-black text-slate-900">{title}</h1>

        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-slate-500">
          {description}
        </p>

        {backTo && (
          <Link
            to={backTo}
            className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-[1.02]"
          >
            <ArrowLeft size={16} />
            {backLabel || "Kembali"}
          </Link>
        )}
      </div>
    </div>
  );
}
