import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, MapPin, Ticket, Trophy, Users, Vote } from "lucide-react";
import usePublicEvents from "@/hooks/usePublicEvents";
import HargaTiket from "@/components/shared/HargaTiket";
import LoadingDots from "@/components/shared/LoadingDots";
import { formatTanggal } from "@/lib/format";
import { rentangTanggal, satuanPeserta } from "@/lib/hargaTiket";

function EventCard({ event, contest }) {
  const Icon = contest ? Trophy : Ticket;
  const date = contest
    ? event.waktu_selesai && `Berakhir ${formatTanggal(event.waktu_selesai)}`
    : event.waktu_mulai && rentangTanggal(event.waktu_mulai, event.waktu_selesai);
  const link = `/event/${event.slug}`;
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-green-900/12 bg-white p-3.5 shadow-sm transition-colors hover:border-green-600/45 sm:p-5">
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <div data-poster className={`grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-green-900/10 sm:size-24 ${contest ? "bg-secondary-soft" : "bg-green-100"}`}>
          <Icon className="col-start-1 row-start-1 text-green-700" size={23} aria-hidden="true" />
          {event.poster_url && <img src={event.poster_url} alt="" width="96" height="96" loading="lazy" decoding="async" className="col-start-1 row-start-1 size-full bg-white object-contain" onError={(e) => { e.currentTarget.hidden = true; }} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-green-700">{event.kategori || (contest ? "Lomba" : "Kegiatan")}</p>
          <h3 className="mt-1 text-base leading-snug font-extrabold text-green-900 sm:text-xl"><Link to={link} className="hover:underline">{event.nama}</Link></h3>
          {date && <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-700"><CalendarDays size={14} className="shrink-0 text-green-700" aria-hidden="true" />{date}</p>}
        </div>
      </div>
      {event.deskripsi && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{event.deskripsi}</p>}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 pb-3 text-xs text-slate-700">
        {!contest && event.lokasi && <span className="inline-flex min-w-0 items-start gap-1.5"><MapPin size={14} className="shrink-0 text-green-700" aria-hidden="true" />{event.lokasi}</span>}
        {Number(event.kuota) > 0 && <span className="inline-flex items-center gap-1.5"><Users size={14} className="shrink-0 text-green-700" aria-hidden="true" />{event.kuota} {satuanPeserta(event)}</span>}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-green-900/10 pt-3">
        <HargaTiket event={event} className="min-w-0" />
        <div className="flex flex-wrap gap-2">
          {event.voting_status === "open" && <Link to={`/v/${event.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-green-900/15 px-3 text-sm font-bold text-green-800 hover:bg-green-100"><Vote size={15} aria-hidden="true" />Voting</Link>}
          <Link to={link} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-green-800 px-3 text-sm font-bold text-white hover:bg-green-700">{contest ? "Lihat Detail Lomba" : "Lihat Tiket"}<ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}

function EventGroup({ id, title, description, events, icon: Icon, contest }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <div className="mb-4 flex items-start gap-3 border-b border-green-900/12 pb-4">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-green-800 ${contest ? "bg-secondary-soft" : "bg-green-100"}`}><Icon size={19} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1"><h2 id={`${id}-title`} className="text-xl font-extrabold tracking-tight text-green-900 sm:text-2xl">{title}</h2><p className="mt-1 text-sm text-slate-600">{description}</p></div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-green-800" aria-label={`${events.length} pilihan`}>{events.length}</span>
      </div>
      {events.length ? <div className={`grid gap-3 sm:gap-4 ${events.length > 1 ? "lg:grid-cols-2" : ""}`}>{events.map((event) => <EventCard key={event.id} event={event} contest={contest} />)}</div> : <p className="rounded-xl border border-dashed border-green-900/20 bg-white p-4 text-sm text-slate-600">Belum ada yang diumumkan.</p>}
    </section>
  );
}

function CatalogLoader() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex items-center gap-3 rounded-xl border border-green-900/10 bg-green-100 px-4 py-3">
        <LoadingDots />
        <p className="text-sm font-semibold text-green-800">Memuat lomba dan kegiatan…</p>
      </div>
      <div aria-hidden="true" className="mt-6 grid gap-3">
        {[0, 1].map((item) => (
          <div key={item} data-catalog-placeholder className="rounded-2xl border border-green-900/10 bg-white p-4 motion-safe:animate-pulse sm:p-5">
            <div className="flex items-center gap-4">
              <div className="size-16 shrink-0 rounded-xl bg-green-100 sm:size-24" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-2.5 w-20 max-w-full rounded bg-secondary-soft" />
                <div className="h-4 w-4/5 max-w-96 rounded bg-green-200" />
                <div className="h-3 w-1/2 max-w-52 rounded bg-green-100" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-green-900/10 pt-3">
              <div className="h-3 w-24 rounded bg-green-100" />
              <div className="h-10 w-24 rounded-lg bg-green-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EventSection() {
  const { events, loading, error, refetch } = usePublicEvents("all");
  if (loading) return <CatalogLoader />;
  if (error) return <div className="mx-auto max-w-6xl px-4 py-10 text-center" role="status"><p className="font-bold text-green-900">Daftar belum bisa dimuat.</p><button type="button" onClick={refetch} className="mt-3 min-h-11 rounded-lg bg-green-800 px-4 text-sm font-bold text-white">Coba lagi</button></div>;
  const published = Array.isArray(events) ? events : [];
  return (
    <div id="event" className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:space-y-10 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-green-900/10 bg-green-100 px-3 py-2 sm:px-4">
        <nav aria-label="Bagian daftar" className="flex flex-wrap gap-1">
          <a href="#kegiatan-festival" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-bold text-green-900 hover:underline"><Ticket size={16} aria-hidden="true" />Kegiatan</a>
          <a href="#lomba-festival" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-bold text-green-900 hover:underline"><Trophy size={16} aria-hidden="true" />Lomba</a>
        </nav>
        <Link to="/panduan" className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold text-green-800 hover:underline">Cara daftar <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
      <EventGroup id="kegiatan-festival" title="Kegiatan" description="Halaqah, malam puncak, dan kegiatan lain. Tiket berlaku per peserta." events={published.filter((event) => event.jenis !== "lomba")} icon={Ticket} />
      <EventGroup id="lomba-festival" title="Lomba" description="Lomba diikuti atas nama pesantren dan didaftarkan oleh Admin Pesantren." events={published.filter((event) => event.jenis === "lomba")} icon={Trophy} contest />
    </div>
  );
}
