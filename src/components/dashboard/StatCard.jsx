import { useCountUp } from "@/hooks/useCountUp";

/**
 * Kartu statistik BLOK WARNA PENUH (tanpa garis border / aksen pinggir).
 *
 * Semua kelas warna ditulis LENGKAP sebagai string literal (bukan dirangkai
 * dinamis seperti `from-${tone}-500`) supaya tetap terdeteksi Tailwind.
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
    block: "from-emerald-500 to-emerald-700",
    shadow: "shadow-emerald-600/30 hover:shadow-emerald-700/40",
  },
  amber: {
    block: "from-amber-500 to-orange-600",
    shadow: "shadow-amber-600/30 hover:shadow-amber-700/40",
  },
  sky: {
    block: "from-sky-500 to-blue-700",
    shadow: "shadow-sky-600/30 hover:shadow-sky-700/40",
  },
  violet: {
    block: "from-violet-500 to-purple-700",
    shadow: "shadow-violet-600/30 hover:shadow-violet-700/40",
  },
  rose: {
    block: "from-rose-500 to-red-700",
    shadow: "shadow-rose-600/30 hover:shadow-rose-700/40",
  },
  slate: {
    block: "from-slate-600 to-slate-800",
    shadow: "shadow-slate-700/30 hover:shadow-slate-800/40",
  },
};

const TONE_KELUAR = ["emerald", "amber", "sky", "violet", "rose", "slate"];

/** Grafik garis mini (SVG, tanpa dependensi). Tanpa titik agar tidak terdistorsi. */
function Sparkline({ data, className = "" }) {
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
  const area = `${garis} L${W},${H} L0,${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path d={area} fill="rgba(255,255,255,.20)" />
      <path
        d={garis}
        fill="none"
        stroke="rgba(255,255,255,.92)"
        strokeWidth="1.6"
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
  className = "",
}) {
  const t = TONES[tone] ?? TONES.emerald;
  const display = useCountUp(value);
  const adaProgres = Number.isFinite(Number(progress));
  const persen = adaProgres ? Math.max(0, Math.min(100, Number(progress))) : 0;

  const angka = (
    <>
      {display}
      {suffix ? (
        <span className="ml-0.5 text-xl font-bold text-white/70">{suffix}</span>
      ) : null}
    </>
  );

  const chip = (ukuran) =>
    Icon ? (
      <span
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white transition duration-300 group-hover:scale-110 ${ukuran}`}
      >
        <Icon size={ukuran === "h-12 w-12" ? 22 : 18} />
      </span>
    ) : null;

  const barProgres = adaProgres ? (
    <div className="mt-3 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
        <div
          className="h-full rounded-full bg-white transition-all duration-700 ease-out"
          style={{ width: `${persen}%` }}
        />
      </div>

      {progressLabel ? (
        <span className="shrink-0 text-[11px] font-bold tabular-nums text-white/85">
          {progressLabel}
        </span>
      ) : null}
    </div>
  ) : null;

  /* ── Varian ringkas ── */
  if (variant === "compact") {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${t.block} ${t.shadow} ${className}`}
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
              {title}
            </p>

            <h3 className="mt-1.5 text-3xl font-black leading-none tracking-tight tabular-nums">
              {angka}
            </h3>
          </div>

          {chip("h-10 w-10")}
        </div>

        {barProgres}

        {!adaProgres && trend ? (
          <div className="relative -mx-1 mt-2 h-8">
            <Sparkline data={trend} className="h-full w-full" />
          </div>
        ) : null}
      </div>
    );
  }

  /* ── Varian default ── */
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${t.block} ${t.shadow} ${className}`}
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10 blur-2xl transition-opacity duration-300 group-hover:opacity-90" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full bg-white/5 blur-2xl" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
            {title}
          </p>

          {chip("h-12 w-12")}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <h3 className="text-4xl font-black leading-none tracking-tight tabular-nums">
            {angka}
          </h3>

          {delta ? (
            <span className="mb-1 inline-flex items-center rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
              {delta}
            </span>
          ) : null}
        </div>

        {description ? (
          <div className="mt-2.5 text-sm leading-relaxed text-white/80">
            {description}
          </div>
        ) : null}

        {barProgres}

        {!adaProgres && trend ? (
          <div className="relative -mx-1 mt-3 h-9">
            <Sparkline data={trend} className="h-full w-full" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export { TONE_KELUAR as STATCARD_TONES };
