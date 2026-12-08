import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Layers, MapPin, Trophy, Users } from "lucide-react";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { rentangTanggal } from "@/lib/hargaTiket";

export default function FestivalSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;
  const events = festival?.events || [];
  const stats = [
    { icon: Layers, label: "Kegiatan", value: events.length },
    { icon: Trophy, label: "Kategori", value: new Set(events.map((e) => e.kategori || e.jenis || "Umum")).size },
    { icon: Users, label: "Total kuota", value: events.reduce((sum, event) => sum + Number(event.kuota || 0), 0) },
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
      {events.length > 0 && <div className="rounded-3xl bg-green-900 p-4 text-white sm:p-6">
        <h3 className="border-b border-white/20 pb-3 text-xs font-semibold uppercase tracking-[.18em] text-fest-gold-light">Festival dalam angka</h3>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center sm:gap-4">
          {stats.map(({ icon: Icon, label, value }) => <div key={label} className="min-w-0 py-1">
            <dt className="text-xs text-white/85"><Icon aria-hidden="true" size={16} className="mx-auto mb-1.5 text-fest-gold-light" />{label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{value.toLocaleString("id-ID")}</dd>
          </div>)}
        </dl>
      </div>}
    </section>
  );
}
