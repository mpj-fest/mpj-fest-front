import { Layers, Trophy, Users } from "lucide-react";

const formatTahun = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" });

export default function FestivalSection({ festival }) {
  const events = festival?.events || [];
  const start = festival?.tanggal_mulai ? Date.parse(festival.tanggal_mulai) : NaN;
  const year = Number.isFinite(start) ? formatTahun.format(start) : "—";
  const stats = [
    { icon: Layers, label: "Event", value: festival && events.length },
    { icon: Trophy, label: "Kategori", value: festival && new Set(events.map((e) => e.kategori || e.jenis || "Umum")).size },
    { icon: Users, label: "Kuota", value: festival && events.reduce((sum, event) => sum + Number(event.kuota || 0), 0) },
  ];

  return (
    <aside id="festival" aria-labelledby="festival-identity" className="mpj-fest-identity relative min-w-0 scroll-mt-6 overflow-hidden rounded-[40px] p-6 text-white border border-white/15 shadow-[0_20px_50px_rgba(20,57,39,.24)] min-[390px]:p-8 sm:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-yellow-300/20 blur-2xl" />
      <div className="relative">
        <p id="festival-identity" className="text-xs font-bold uppercase tracking-[0.25em]">Komunitas MPJ</p>
        <p className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{year}</p>
        <p className="mt-2 max-w-sm text-sm font-medium leading-relaxed">
          Festival media pondok pesantren se-Jawa Timur — gelar karya, kompetisi, dan kolaborasi lintas pesantren dalam satu panggung kreativitas.
        </p>
        <dl className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="@container flex min-w-0 flex-col items-center rounded-3xl border border-white/15 bg-white/10 px-1 py-3 sm:px-2 sm:py-5 text-center backdrop-blur-sm">
              <dt className="text-xs font-medium">{label}</dt>
              <dd className="order-first mb-1 w-full min-w-0 font-black tabular-nums leading-none whitespace-nowrap" style={{ fontSize: `min(2.25rem, ${132 / Math.max(4, String(value ?? "").length)}cqw)` }}>
                <Icon aria-hidden="true" size={20} className="mx-auto mb-2 text-fest-gold-light" />
                {value ?? <span aria-label="Data belum tersedia">—</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
