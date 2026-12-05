import { Link } from "react-router-dom";
import SectionLink from "@/components/common/SectionLink";
import {
  Sparkles,
  MapPin,
  CalendarDays,
  ArrowRight,
  Trophy,
  Users,
  Layers,
} from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useCountUp } from "@/hooks/useCountUp";
import { formatRangeTanggal } from "@/lib/format";

function Angka({ value, label, icon: Icon }) {
  const display = useCountUp(value);

  return (
    <div className="rounded-3xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur-sm">
      <Icon size={20} className="mx-auto text-yellow-200" />
      <p className="mt-2 text-4xl font-black text-white">{display}</p>
      <p className="mt-1 text-xs font-medium text-white">{label}</p>
    </div>
  );
}

export default function FestivalSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;
  const events = festival?.events || [];

  const totalKuota = events.reduce(
    (acc, e) => acc + Number(e.kuota || 0),
    0,
  );
  const totalKategori = new Set(
    events.map((e) => e.kategori || e.jenis || "Umum"),
  ).size;

  return (
    <section id="festival" className="relative overflow-hidden py-24 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-yellow-100/60 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* min-w-0 pada anak grid: cegah kolom melebar > layar di HP. */}
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* ─── KIRI: teks festival ─── */}
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={15} />
              Tentang Festival
            </span>

            <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {festival?.nama || "MPJ-FEST 2026"}
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              {festival?.deskripsi ||
                "Festival Media Pondok Jawa Timur adalah ajang tahunan komunitas media pondok pesantren se-Jawa Timur — wadah kreativitas santri dalam jurnalistik, fotografi, videografi, dan media digital."}
            </p>

            {/* meta chips */}
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700">
                <MapPin size={16} className="text-green-600" />
                {festival?.lokasi || "Jawa Timur, Indonesia"}
              </span>

              <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700">
                <CalendarDays size={16} className="text-green-600" />
                {formatRangeTanggal(
                  festival?.tanggal_mulai,
                  festival?.tanggal_selesai,
                )}
              </span>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/klaim-akun"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-7 py-4 font-semibold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-[1.02]"
              >
                Klaim Akun Admin Pesantren
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <SectionLink
                id="event"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-green-300 hover:text-green-700"
              >
                Jelajahi Event
              </SectionLink>
            </div>
          </div>

          {/* ─── KANAN: panel visual ─── */}
          <div className="relative min-w-0">
            <div className="absolute -left-8 -top-8 h-40 w-40 rounded-[32px] bg-gradient-to-br from-[#2a7d4b]/40 to-emerald-300/30 blur-2xl" />

            <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#143927] p-8 shadow-[0_30px_80px_rgba(16,185,129,0.35)] sm:p-10">
              {/* ornamen */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-yellow-300/20 blur-2xl" />

              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-white">
                  Komunitas MPJ
                </p>

                <h3 className="mt-3 text-4xl font-black leading-tight text-white sm:text-5xl">
                  {new Date(
                    festival?.tanggal_mulai || Date.now(),
                  ).getFullYear()}
                </h3>

                <p className="mt-2 max-w-sm text-sm font-medium leading-relaxed text-white">
                  Festival media pondok pesantren se-Jawa Timur — gelar karya,
                  kompetisi, dan kolaborasi lintas pesantren dalam satu
                  panggung kreativitas.
                </p>

                <div className="mt-8 grid grid-cols-3 gap-3">
                  <Angka
                    icon={Layers}
                    value={events.length}
                    label="Event"
                  />
                  <Angka
                    icon={Trophy}
                    value={totalKategori}
                    label="Kategori"
                  />
                  <Angka
                    icon={Users}
                    value={totalKuota}
                    label="Kuota"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
