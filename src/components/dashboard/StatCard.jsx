import { useCountUp } from "@/hooks/useCountUp";
import { Skeleton } from "@/components/shared/Skeleton";

/**
 * Kartu statistik — latar gradien tema yang lembut, TANPA garis border/pinggir.
 *
 * Semua kelas warna ditulis LENGKAP sebagai string literal (bukan dirangkai
 * dinamis seperti `from-${tone}-50`) supaya tetap terdeteksi Tailwind.
 *
 * Visual pendukung (opsional, WAJIB dari data asli — jangan dikarang):
 *  - `trend`         : array angka → grafik garis (sparkline) di dasar kartu
 *  - `progress`      : 0-100 → bar progres + `progressLabel` (mis. "12/30")
 *
 * Pemakaian:
 *   <StatCard title="Peserta" value={120} icon={Users} tone="emerald"
 *             trend={s.tren.registrasi} />
 */
const TONES = {
  emerald: {
    card: "from-emerald-50/85 via-white to-white",
    blob: "bg-emerald-300/40",
    chip: "from-emerald-500 to-emerald-600",
    chipShadow: "shadow-emerald-500/30",
    label: "text-emerald-700",
    value: "text-emerald-950",
    delta: "bg-emerald-100 text-emerald-700",
    track: "bg-emerald-100",
    fill: "bg-emerald-500",
    stroke: "#059669",
    area: "rgba(5,150,105,.16)",
  },
  amber: {
    card: "from-amber-50/85 via-white to-white",
    blob: "bg-amber-300/40",
    chip: "from-amber-400 to-amber-500",
    chipShadow: "shadow-amber-500/30",
    label: "text-amber-700",
    value: "text-amber-950",
    delta: "bg-amber-100 text-amber-800",
    track: "bg-amber-100",
    fill: "bg-amber-500",
    stroke: "#d97706",
    area: "rgba(245,158,11,.18)",
  },
  sky: {
    card: "from-sky-50/85 via-white to-white",
    blob: "bg-sky-300/40",
    chip: "from-sky-500 to-blue-600",
    chipShadow: "shadow-sky-500/30",
    label: "text-sky-700",
    value: "text-sky-950",
    delta: "bg-sky-100 text-sky-700",
    track: "bg-sky-100",
    fill: "bg-sky-500",
    stroke: "#0284c7",
    area: "rgba(14,165,233,.16)",
  },
  violet: {
    card: "from-violet-50/85 via-white to-white",
    blob: "bg-violet-300/40",
    chip: "from-violet-500 to-purple-600",
    chipShadow: "shadow-violet-500/30",
    label: "text-violet-700",
    value: "text-violet-950",
    delta: "bg-violet-100 text-violet-700",
    track: "bg-violet-100",
    fill: "bg-violet-500",
    stroke: "#7c3aed",
    area: "rgba(139,92,246,.16)",
  },
  rose: {
    card: "from-rose-50/85 via-white to-white",
    blob: "bg-rose-300/40",
    chip: "from-rose-500 to-red-600",
    chipShadow: "shadow-rose-500/30",
    label: "text-rose-700",
    value: "text-rose-950",
    delta: "bg-rose-100 text-rose-700",
    track: "bg-rose-100",
    fill: "bg-rose-500",
    stroke: "#e11d48",
    area: "rgba(244,63,94,.15)",
  },
  slate: {
    card: "from-slate-50/85 via-white to-white",
    blob: "bg-slate-300/40",
    chip: "from-slate-600 to-slate-800",
    chipShadow: "shadow-slate-600/25",
    label: "text-slate-600",
    value: "text-slate-900",
    delta: "bg-slate-100 text-slate-700",
    track: "bg-slate-200",
    fill: "bg-slate-600",
    stroke: "#475569",
    area: "rgba(100,116,139,.15)",
  },
};

const TONE_KELUAR = ["emerald", "amber", "sky", "violet", "rose", "slate"];

/** Grafik garis mini (SVG, tanpa dependensi). Tanpa titik agar tidak terdistorsi. */
function Sparkline({ data, stroke, area, className = "" }) {
  const titik =
    Array.isArray(data) && data.length > 1
      ? data.map((n) => (Number.isFinite(Number(n)) ? Number(n) : 0))
      : null;

  if (!titik) return null;

  const W = 100;
  const H = 28;
  const maks = Math.max(...titik, 1);
  const langkah = W / (titik.length - 1);
  const yDari = (v) => H - (v / maks) * (H - 8) - 4;

  const koordinat = titik.map((v, i) => [i * langkah, yDari(v)]);
  const garis = koordinat
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");
  const bidang = `${garis} L${W},${H} L0,${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path d={bidang} fill={area} />
      <path
        d={garis}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "emerald",
  delta,
  suffix,
  variant = "default",
  progress,
  progressLabel,
  trend,
  loading = false,
  className = "",
}) {
  const t = TONES[tone] ?? TONES.emerald;
  const display = useCountUp(value);
  const adaProgres = Number.isFinite(Number(progress));
  const persen = adaProgres ? Math.max(0, Math.min(100, Number(progress))) : 0;

  // Saat data belum datang, JANGAN tampilkan angka 0 — itu terbaca sebagai
  // "tidak ada pembayaran" padahal sebenarnya masih memuat. Ganti dengan
  // skeleton setinggi angka supaya tata letak tidak melompat.
  const angka = loading ? (
    <Skeleton className="inline-block h-9 w-24 align-middle" />
  ) : (
    <>
      {display}
      {suffix ? (
        <span className={`ml-0.5 text-xl font-bold ${t.label}`}>{suffix}</span>
      ) : null}
    </>
  );

  const chip = (kelas) =>
    Icon ? (
      <span
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition duration-300 group-hover:scale-110 ${t.chip} ${t.chipShadow} ${kelas}`}
      >
        <Icon size={kelas === "h-12 w-12" ? 22 : 18} />
      </span>
    ) : null;

  const barProgres = loading ? (
    <Skeleton className="mt-3 h-1.5 w-full" />
  ) : adaProgres ? (
    <div className="mt-3 flex items-center gap-2">
      <div
        className={`h-1.5 flex-1 overflow-hidden rounded-full ${t.track}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${t.fill}`}
          style={{ width: `${persen}%` }}
        />
      </div>

      {progressLabel ? (
        <span className="shrink-0 text-[11px] font-bold tabular-nums text-slate-500">
          {progressLabel}
        </span>
      ) : null}
    </div>
  ) : null;

  const grafik =
    !adaProgres && trend ? (
      <div className={`relative -mx-1 h-8 ${variant === "compact" ? "mt-2" : "mt-3"}`}>
        <Sparkline
          data={trend}
          stroke={t.stroke}
          area={t.area}
          className="h-full w-full"
        />
      </div>
    ) : null;

  /* ── Varian ringkas ── */
  if (variant === "compact") {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.10)] ${t.card} ${className}`}
      >
        <div
          className={`pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl ${t.blob}`}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className={`text-[11px] font-bold uppercase tracking-[0.14em] ${t.label}`}
            >
              {title}
            </p>

            <h3
              className={`mt-1.5 text-3xl font-black leading-none tracking-tight tabular-nums ${t.value}`}
            >
              {angka}
            </h3>
          </div>

          {chip("h-10 w-10")}
        </div>

        {barProgres}
        {grafik}
      </div>
    );
  }

  /* ── Varian default ── */
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)] ${t.card} ${className}`}
    >
      <div
        className={`pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-80 ${t.blob}`}
      />
      <div
        className={`pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full blur-2xl ${t.blob}`}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`pt-1 text-[11px] font-bold uppercase tracking-[0.14em] ${t.label}`}
          >
            {title}
          </p>

          {chip("h-12 w-12")}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <h3
            className={`text-4xl font-black leading-none tracking-tight tabular-nums ${t.value}`}
          >
            {angka}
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

        {barProgres}
        {grafik}
      </div>
    </div>
  );
}

export { TONE_KELUAR as STATCARD_TONES };
