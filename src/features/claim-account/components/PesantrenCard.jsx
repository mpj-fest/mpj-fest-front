import { Building2, MapPin, BadgeCheck, ShieldAlert } from "lucide-react";

/** Kartu ringkas data pesantren hasil pencarian NIP. */
export default function PesantrenCard({ data }) {
  return (
    <div className="mt-6 rounded-2xl border border-green-900/15 bg-green-50 p-4 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
          <Building2 size={22} className="text-green-700" />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Pesantren ditemukan
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900">{data.nama}</h2>

          <p className="mt-1 text-sm text-slate-500">
            NIP <strong className="text-slate-700">{data.nip || "-"}</strong>
            {data.kota ? ` · ${data.kota}` : ""}
            {data.region ? ` · ${data.region}` : ""}
          </p>

          {data.alamat && (
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              {data.alamat}
            </p>
          )}
        </div>
      </div>

      {data.is_active ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <BadgeCheck size={12} />
          Pesantren aktif di MPJApps
        </p>
      ) : (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
          <ShieldAlert size={12} />
          Pesantren non-aktif di MPJApps
        </p>
      )}
    </div>
  );
}
