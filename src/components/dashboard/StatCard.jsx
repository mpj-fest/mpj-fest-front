import { useCountUp } from "@/hooks/useCountUp";
import { Skeleton } from "@/components/shared/Skeleton";

/**
 * Kartu statistik: label, angka, lalu konteks (progres atau tren). Tanpa efek
 * angkat saat disorot karena kartu ini tidak bisa diklik.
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
    label: "text-emerald-700",
    delta: "bg-emerald-100 text-emerald-700",
    track: "bg-emerald-100",
    fill: "bg-emerald-500",
    stroke: "#059669",
    area: "rgba(5,150,105,.16)",
  },
  amber: {
    label: "text-amber-700",
    delta: "bg-amber-100 text-amber-800",
    track: "bg-amber-100",
    fill: "bg-amber-500",
    stroke: "#d97706",
    area: "rgba(245,158,11,.18)",
  },
  sky: {
    label: "text-sky-700",
    delta: "bg-sky-100 text-sky-700",
    track: "bg-sky-100",
    fill: "bg-sky-500",
    stroke: "#0284c7",
    area: "rgba(14,165,233,.16)",
  },
  violet: {
    label: "text-violet-700",
    delta: "bg-violet-100 text-violet-700",
    track: "bg-violet-100",
    fill: "bg-violet-500",
    stroke: "#7c3aed",
    area: "rgba(139,92,246,.16)",
  },
  rose: {
    label: "text-rose-700",
    delta: "bg-rose-100 text-rose-700",
    track: "bg-rose-100",
    fill: "bg-rose-500",
    stroke: "#e11d48",
    area: "rgba(244,63,94,.15)",
  },
  slate: {
    label: "text-slate-600",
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
        <span className={`ml-0.5 text-base font-bold ${t.label}`}>{suffix}</span>
      ) : null}
    </>
  );

  const chip = Icon ? (
    <span
      className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:flex ${t.delta}`}
    >
      <Icon size={18} aria-hidden="true" />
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
        <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-600">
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

  const ringkas = variant === "compact";

  return (
    <div
      className={`flex flex-col rounded-2xl border border-slate-200 bg-white ${
        ringkas ? "p-3 sm:p-4" : "p-4 sm:p-5"
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug text-slate-600">{title}</p>
        {ringkas ? null : chip}
      </div>

      <div className="mt-1 flex flex-wrap items-end gap-2">
        <p
          className={`font-extrabold leading-none tracking-tight tabular-nums text-slate-900 ${
            ringkas ? "text-2xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {angka}
        </p>

        {delta ? (
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${t.delta}`}>{delta}</span>
        ) : null}
      </div>

      {description ? (
        <div className="mt-2 hidden text-sm leading-relaxed text-slate-600 sm:block">
          {description}
        </div>
      ) : null}

      <div className="mt-auto">
        {barProgres}
        {grafik}
      </div>
    </div>
  );
}

export { TONE_KELUAR as STATCARD_TONES };
