import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

/** Pintasan ke satu halaman: baris ringkas yang mudah ditekan di HP. */
export default function ActionCard({ title, description, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-green-300 hover:bg-green-50 sm:p-4"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{title}</span>
        <span className="block text-sm text-slate-600">{description}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
    </Link>
  );
}
