import { useCountUp } from "@/hooks/useCountUp";

/**
 * Kartu statistik berwarna sesuai tema.
 *
 * Catatan: semua kelas warna ditulis LENGKAP sebagai string literal (bukan
 * dirangkai dinamis seperti `bg-${tone}-100`) supaya tetap terdeteksi Tailwind.
 *
 * Pemakaian:
 *   <StatCard title="Peserta" value={120} icon={Users} tone="emerald" />
 *   <StatCard variant="compact" title="Registrasi Hari Ini" value={3} tone="sky" />
 */
const TONES = {
  emerald: {
    card: "border-emerald-100 from-emerald-50/85 via-white to-white",
    blob: "bg-emerald-300/40",
    chip: "from-emerald-500 to-emerald-600",
    chipShadow: "shadow-emerald-500/30",
    bar: "from-emerald-400 to-emerald-600",
    label: "text-emerald-700",
    value: "text-emerald-950",
    delta: "bg-emerald-100 text-emerald-700",
  },
  amber: {
    card: "border-amber-100 from-amber-50/85 via-white to-white",
    blob: "bg-amber-300/40",
    chip: "from-amber-400 to-amber-500",
    chipShadow: "shadow-amber-500/30",
    bar: "from-amber-300 to-amber-500",
    label: "text-amber-700",
    value: "text-amber-950",
    delta: "bg-amber-100 text-amber-800",
  },
  sky: {
    card: "border-sky-100 from-sky-50/85 via-white to-white",
    blob: "bg-sky-300/40",
    chip: "from-sky-500 to-blue-600",
    chipShadow: "shadow-sky-500/30",
    bar: "from-sky-400 to-blue-600",
    label: "text-sky-700",
    value: "text-sky-950",
    delta: "bg-sky-100 text-sky-700",
  },
  violet: {
    card: "border-violet-100 from-violet-50/85 via-white to-white",
    blob: "bg-violet-300/40",
    chip: "from-violet-500 to-purple-600",
    chipShadow: "shadow-violet-500/30",
    bar: "from-violet-400 to-purple-600",
    label: "text-violet-700",
    value: "text-violet-950",
    delta: "bg-violet-100 text-violet-700",
  },
  rose: {
    card: "border-rose-100 from-rose-50/85 via-white to-white",
    blob: "bg-rose-300/40",
    chip: "from-rose-500 to-red-600",
    chipShadow: "shadow-rose-500/30",
    bar: "from-rose-400 to-red-600",
    label: "text-rose-700",
    value: "text-rose-950",
    delta: "bg-rose-100 text-rose-700",
  },
  slate: {
    card: "border-slate-200 from-slate-50/85 via-white to-white",
    blob: "bg-slate-300/40",
    chip: "from-slate-600 to-slate-800",
    chipShadow: "shadow-slate-600/25",
    bar: "from-slate-400 to-slate-700",
    label: "text-slate-600",
    value: "text-slate-900",
    delta: "bg-slate-100 text-slate-700",
  },
};

const toneKeluar = ["emerald", "amber", "sky", "violet", "rose", "slate"];

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "emerald",
  delta,
  suffix,
  variant = "default",
  iconColor, // legacy: override warna latar chip ikon
  className = "",
}) {
  const t = TONES[tone] ?? TONES.emerald;
  const display = useCountUp(value);

  const chip = Icon ? (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition duration-300 group-hover:scale-105 ${t.chip} ${t.chipShadow}`}
      style={
        iconColor
          ? { background: iconColor, color: "#1f5138", boxShadow: "none" }
          : undefined
      }
    >
      <Icon size={19} />
    </span>
  ) : null;

  /* ── Varian ringkas: dipakai untuk strip "Ringkasan" (label + angka) ── */
  if (variant === "compact") {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(15,23,42,0.09)] ${t.card} ${className}`}
      >
        <div
          className={`pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl ${t.blob}`}
        />
        <div
          className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${t.bar}`}
        />

        <div className="relative flex items-center justify-between gap-3 pl-2">
          <div className="min-w-0">
            <p
              className={`text-[11px] font-bold uppercase tracking-[0.14em] ${t.label}`}
            >
              {title}
            </p>

            <h3
              className={`mt-1.5 text-3xl font-black leading-none tracking-tight tabular-nums ${t.value}`}
            >
              {display}
              {suffix ? (
                <span className="ml-0.5 text-lg font-bold opacity-60">
                  {suffix}
                </span>
              ) : null}
            </h3>
          </div>

          {Icon ? (
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition duration-300 group-hover:scale-110 ${t.chip} ${t.chipShadow}`}
            >
              <Icon size={18} />
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  /* ── Varian default ── */
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)] ${t.card} ${className}`}
    >
      {/* blob dekoratif */}
      <div
        className={`pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-80 ${t.blob}`}
      />

      {/* garis aksen atas */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.bar}`}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`pt-1 text-[11px] font-bold uppercase tracking-[0.14em] ${t.label}`}
          >
            {title}
          </p>

          {chip}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <h3
            className={`text-4xl font-black leading-none tracking-tight tabular-nums ${t.value}`}
          >
            {display}
            {suffix ? (
              <span className="ml-0.5 text-xl font-bold opacity-60">
                {suffix}
              </span>
            ) : null}
          </h3>

          {delta ? (
            <span
              className={`mb-1 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${t.delta}`}
            >
              {delta}
            </span>
          ) : null}
        </div>

        {description ? (
          <div className="mt-2.5 text-sm leading-relaxed text-slate-500">
            {description}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export { toneKeluar as STATCARD_TONES };
