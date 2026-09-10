import { Link } from "react-router-dom";
import SectionLink from "@/components/common/SectionLink";
import {
  Sparkles,
  CalendarDays,
  Users,
  Shapes,
  PartyPopper,
  ArrowRight,
  MapPin,
} from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useCountUp } from "@/hooks/useCountUp";
import { formatRupiah } from "@/lib/format";

function StatTile({ icon: Icon, value, suffix, label, tint }) {
  const display = useCountUp(value);

  return (
    <div className="flex items-center gap-4 rounded-3xl border border-white/60 bg-white/70 p-4 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tint}`}
      >
        <Icon size={22} />
      </div>

      <div className="min-w-0">
        <p className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          {display}
          {suffix && (
            <span className="text-base font-bold text-slate-400">{suffix}</span>
          )}
        </p>

        <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">
          {label}
        </p>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;
  const events = festival?.events || [];

  const totalEvent = events.length;
  const totalKuota = events.reduce(
    (acc, e) => acc + Number(e.kuota || 0),
    0,
  );
  const totalKategori = new Set(
    events.map((e) => e.kategori || e.jenis || "Umum"),
  ).size;
  const htmTermurah =
    events.length > 0
      ? Math.min(...events.map((e) => Number(e.htm || 0)))
      : 0;

  return (
    <section className="relative overflow-hidden pb-16 pt-28 lg:flex lg:min-h-[calc(100svh-88px)] lg:items-center lg:pb-24">
      {/* dekorasi background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-green-200/40 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-lime-100/50 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* ─── KIRI: teks ─── */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={15} />
              {festival?.nama || "Festival Media Pondok Jawa Timur"}
            </span>

            <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
              Festival
              <span className="gradient-text block">Media Pondok</span>
              Jawa Timur
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-slate-600">
              Festival tahunan komunitas MPJ — wadah kreativitas santri media
              pondok pesantren se-Jawa Timur dalam bidang jurnalistik,
              fotografi, videografi, desain grafis, media digital, dan karya
              kreatif berbasis teknologi.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/klaim-akun"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-7 py-4 font-semibold text-white shadow-lg shadow-green-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-green-500/40"
              >
                Klaim Akun Admin Pesantren
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <SectionLink
                id="event"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-7 py-4 font-semibold text-slate-700 shadow-sm backdrop-blur transition-all duration-300 hover:border-green-300 hover:text-green-700"
              >
                <CalendarDays size={18} />
                Lihat Event
              </SectionLink>
            </div>
          </div>

          {/* ─── KANAN: kartu festival ─── */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-[32px] bg-gradient-to-br from-[#e4b93a]/60 to-amber-200/40 blur-2xl" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-gradient-to-br from-green-300/50 to-emerald-200/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-[36px] border border-white/70 bg-white/80 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur-2xl">
              {/* strip atas */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2a7d4b] via-[#2a7d4b] to-[#e4b93a]" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Festival Aktif
                  </p>

                  <h3 className="mt-1 text-2xl font-black text-slate-900">
                    {festival?.nama || "MPJ-FEST 2026"}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Live
                </span>
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={15} className="shrink-0 text-green-600" />
                {festival?.lokasi || "Jawa Timur, Indonesia"}
              </div>

              {/* kartu mini event pertama */}
              <div className="mt-6 space-y-3">
                {events.slice(0, 3).map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 transition hover:border-green-200"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {e.nama}
                      </p>

                      <p className="text-xs text-slate-400">
                        {e.kategori || "Event"} • Kuota {e.kuota}
                      </p>
                    </div>

                    <span className="ml-3 shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">
                      {e.htm > 0 ? formatRupiah(e.htm) : "Gratis"}
                    </span>
                  </div>
                ))}

                {events.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
                    Belum ada event — nantikan segera!
                  </div>
                )}
              </div>
            </div>

            {/* chip melayang */}
            <div className="absolute -right-3 -top-4 hidden animate-float items-center gap-2 rounded-2xl border border-white/70 bg-white/90 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xl backdrop-blur sm:flex">
              <PartyPopper size={16} className="text-green-600" />
              {new Date(festival?.tanggal_mulai || Date.now()).getFullYear()}
            </div>
          </div>
        </div>

        {/* ─── BAND STATISTIK DINAMIS ─── */}
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            icon={CalendarDays}
            value={totalEvent}
            label="Total Event"
            tint="bg-green-100 text-green-700"
          />

          <StatTile
            icon={Users}
            value={totalKuota}
            label="Kuota Peserta"
            tint="bg-yellow-100 text-yellow-700"
          />

          <StatTile
            icon={Shapes}
            value={totalKategori}
            label="Kategori Kegiatan"
            tint="bg-blue-100 text-blue-700"
          />

          <StatTile
            icon={PartyPopper}
            value={events.length > 0 ? htmTermurah : 0}
            suffix={events.length > 0 ? "+" : ""}
            label={
              events.length > 0 ? "HTM Mulai Dari" : "Segera Hadir"
            }
            tint="bg-purple-100 text-purple-700"
          />
        </div>
      </div>
    </section>
  );
}
