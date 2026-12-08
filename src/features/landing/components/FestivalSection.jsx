import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Layers, MapPin, Trophy, Users } from "lucide-react";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { rentangTanggal } from "@/lib/hargaTiket";

const formatTahun = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" });

function FestivalIdentityCard({ year, stats }) {
  return (
    <aside aria-labelledby="festival-identity" className="mpj-fest-identity relative min-w-0 overflow-hidden rounded-[40px] p-6 text-white shadow-[0_30px_80px_rgba(16,185,129,0.35)] min-[390px]:p-8 sm:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-yellow-300/20 blur-2xl" />
      <div className="relative">
        <p id="festival-identity" className="text-xs font-bold uppercase tracking-[0.25em]">Komunitas MPJ</p>
        <p className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{year}</p>
        <p className="mt-2 max-w-sm text-sm font-medium leading-relaxed">
          Festival media pondok pesantren se-Jawa Timur — gelar karya, kompetisi, dan kolaborasi lintas pesantren dalam satu panggung kreativitas.
        </p>
        <dl className="mt-8 grid grid-cols-1 gap-3 min-[390px]:grid-cols-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex min-w-0 flex-col items-center rounded-3xl border border-white/15 bg-white/10 px-2 py-5 text-center backdrop-blur-sm">
              <dt className="text-xs font-medium">{label}</dt>
              <dd className="order-first mb-1 max-w-full break-all text-3xl font-black sm:text-4xl">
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

export default function FestivalSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;
  const events = festival?.events || [];
  const start = festival?.tanggal_mulai ? Date.parse(festival.tanggal_mulai) : NaN;
  const year = Number.isFinite(start) ? formatTahun.format(start) : "—";
  const stats = [
    { icon: Layers, label: "Event", value: festival && events.length },
    { icon: Trophy, label: "Kategori", value: festival && new Set(events.map((e) => e.kategori || e.jenis || "Umum")).size },
    { icon: Users, label: "Kuota", value: festival && events.reduce((sum, event) => sum + Number(event.kuota || 0), 0) },
  ];

  return (
    <section id="festival" className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <div>
        <h2 className="text-3xl font-black tracking-tight text-green-900 sm:text-4xl">{festival?.nama || "MPJ Fest"}</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-slate-700">{festival?.deskripsi || "Ajang karya dan silaturahmi komunitas media pondok pesantren se-Jawa Timur."}</p>
        {festival && <ul className="mt-5 space-y-2 text-sm text-green-800">
          {festival.lokasi && <li className="flex items-start gap-2"><MapPin size={17} className="shrink-0" /> {festival.lokasi}</li>}
          {festival.tanggal_mulai && <li className="flex items-start gap-2"><CalendarDays size={17} className="shrink-0" /> {rentangTanggal(festival.tanggal_mulai, festival.tanggal_selesai)}</li>}
        </ul>}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/kegiatan" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-green-600">Lihat Lomba & Kegiatan <ArrowRight size={16} /></Link>
          <Link to="/klaim-akun" className="inline-flex min-h-11 items-center rounded-xl border border-green-900/15 bg-white px-4 text-sm font-semibold text-green-800 hover:bg-green-100">Klaim Akun Pesantren</Link>
        </div>
      </div>
      <FestivalIdentityCard year={year} stats={stats} />
    </section>
  );
}
