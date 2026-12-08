import { ArrowRight, CalendarDays, MapPin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { rentangTanggal } from "@/lib/hargaTiket";

export default function HeroSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;
  const tanggal = festival?.tanggal_mulai ? rentangTanggal(festival.tanggal_mulai, festival.tanggal_selesai) : null;
  const lokasi = festival?.lokasi;

  return (
    <section className="relative isolate overflow-hidden bg-[#143927] bg-[radial-gradient(ellipse_at_95%_0%,#2a7d4b,transparent_62%),linear-gradient(115deg,#143927,#256a4a)] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[.09] [background-image:repeating-linear-gradient(135deg,transparent_0_21px,white_22px,transparent_23px_45px)] [mask-image:linear-gradient(90deg,transparent_25%,#000)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 py-11 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:gap-16 lg:py-20">
        <div className="min-w-0">
          <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[.22em] text-[#f4d579] sm:text-xs"><span className="h-px w-6 shrink-0 bg-[#e4b93a]" /> Media Pondok Jawa Timur</p>
          <h1 className="mt-4 max-w-2xl wrap-anywhere text-[clamp(2.75rem,7.4vw,5.75rem)] leading-[.98] font-black tracking-[-.055em]">{festival?.nama || "MPJ Fest"}</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">Gelar karya, lomba, dan silaturahmi insan media pesantren se-Jawa Timur.</p>
          {(tanggal || lokasi) && <ul className="mt-6 space-y-2.5 text-sm font-medium text-white/95">
            {tanggal && <li className="flex items-start gap-2.5"><CalendarDays size={17} className="shrink-0 text-[#f4d579]" />{tanggal}</li>}
            {lokasi && <li className="flex items-start gap-2.5 wrap-anywhere"><MapPin size={17} className="shrink-0 text-[#f4d579]" />{lokasi}</li>}
          </ul>}
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link to="/kegiatan" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#e4b93a] px-4 text-sm font-bold text-[#143927] hover:bg-[#f4d579]">Lihat Lomba & Kegiatan <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link to="/klaim-akun" className="inline-flex min-h-12 items-center rounded-lg border border-white/45 px-4 text-sm font-bold text-white hover:bg-white/10">Klaim Akun Pesantren</Link>
          </div>
        </div>
        <div aria-hidden="true" className="relative hidden overflow-hidden rounded-3xl border border-[#f4d579]/40 bg-[#143927]/85 shadow-2xl lg:block">
          <div className="flex items-center justify-between border-b border-white/15 px-7 py-5 text-[11px] font-bold tracking-[.24em] text-[#f4d579]"><span>FESTIVAL MEDIA PONDOK</span><Ticket size={19} /></div>
          <div className="relative grid min-h-48 place-items-center p-10">
            <div className="absolute size-56 rotate-45 rounded-3xl border border-white/10 ring-[18px] ring-white/5" />
            <img src="/mpj-vertical-white.png" alt="" width="180" className="relative max-h-36 w-auto max-w-full object-contain" />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#f4d579]/45 px-7 py-5 text-xs font-semibold tracking-widest text-white/90"><span>RUANG KARYA SANTRI</span><span className="h-5 w-14 bg-[repeating-linear-gradient(90deg,#f4d579_0_2px,transparent_2px_4px,#f4d579_4px_5px,transparent_5px_8px)]" /></div>
        </div>
      </div>
    </section>
  );
}
