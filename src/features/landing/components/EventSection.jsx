import { Link } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Users,
  Vote,
  Ticket,
  Sparkles,
  ArrowRight,
  Trophy,
} from "lucide-react";

import usePublicEvents from "@/hooks/usePublicEvents";
import LoadingState from "@/components/shared/LoadingState";
import { formatTanggal } from "@/lib/format";

export default function EventSection() {
  const { events, loading } = usePublicEvents("all");
  const safeEvents = Array.isArray(events) ? events : [];

  return (
    <section id="event" className="relative overflow-hidden py-24 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-72 w-[600px] -translate-x-1/2 rounded-full bg-green-100/50 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={15} />
            Daftar Event
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Pilih Event Favoritmu
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Dari lomba fotografi hingga sarasehan media — semua bisa diikuti
            santri media pondok pesantren se-Jawa Timur.
            <span className="mt-2 block text-sm text-slate-500">
              Semua peserta didaftarkan oleh <strong>Admin Pesantren</strong> - non-lomba per anggota, lomba per lembaga. Anggota klaim akun untuk tiket dan sertifikat.
            </span>
          </p>
        </div>

        {/* GRID */}
        {loading ? (
          <LoadingState compact label="Memuat event…" />
        ) : safeEvents.length === 0 ? (
          <div className="mx-auto mt-14 max-w-lg rounded-[32px] border border-dashed border-slate-300 bg-white/60 p-10 text-center backdrop-blur">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50">
              <CalendarDays size={28} className="text-emerald-500" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-800">
              Belum Ada Event
            </h3>
            <p className="mt-2 text-slate-500">
              Tim kami sedang menyiapkan daftar event festival. Cek kembali
              secara berkala ya!
            </p>
          </div>
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {safeEvents.map((event) => {
              const isLomba =
                (event.kategori || event.jenis || "").toLowerCase().includes(
                  "lomba",
                );
              const votingOpen = event.voting_status === "open";

              return (
                <div
                  key={event.id}
                  className="group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
                >
                  {/* strip aksen atas */}
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${
                      isLomba
                        ? "bg-gradient-to-r from-[#e4b93a] to-[#c88f1e]"
                        : "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc]"
                    }`}
                  />

                  {event.poster_url && (
                    <img
                      src={event.poster_url}
                      alt={`Poster ${event.nama}`}
                      loading="lazy"
                      className="mb-5 aspect-square w-full rounded-2xl bg-slate-50 object-contain"
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        isLomba
                          ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                          : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      }`}
                    >
                      {isLomba ? "Lomba" : "Non Lomba"}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <Users size={13} />
                      Kuota {event.kuota} {isLomba ? "lembaga" : "peserta"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-black text-slate-900 transition group-hover:text-green-700">
                    {event.nama}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                    {event.deskripsi}
                  </p>

                  {isLomba && (event.kategori_pemenang || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(event.kategori_pemenang || []).map((juara) => (
                        <span
                          key={juara}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
                        >
                          <Trophy size={11} />
                          {juara}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={14} className="shrink-0 text-green-600" />
                      {event.lokasi || "Jawa Timur"}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays
                        size={14}
                        className="shrink-0 text-green-600"
                      />
                      {formatTanggal(event.waktu_mulai)}
                    </p>

                    <p className="flex items-center gap-2">
                      <Users size={14} className="shrink-0 text-green-600" />
                      Peserta:{" "}
                      <strong className="font-semibold text-slate-700">
                        {isLomba ? "Lembaga (via Admin Pesantren)" : "Anggota"}
                      </strong>
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Biaya Pendaftaran
                      </p>

                      {/* Nominal HTM tidak ditampilkan di landing; panitia
                          menginformasikan biaya lewat kanal resmi. */}
                      <p className="text-sm font-bold text-green-700">
                        Informasi biaya via panitia
                      </p>
                    </div>

                    {votingOpen ? (
                      <Link
                        to={`/v/${event.slug}`}
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.03]"
                      >
                        <Vote size={16} />
                        Vote
                      </Link>
                    ) : (
                      <Link
                        to={isLomba ? "/login" : "/klaim-akun"}
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-green-300 hover:text-green-700"
                      >
                        <Ticket size={16} />
                        {isLomba ? "Daftar Lembaga" : "Masuk Admin Pesantren"}
                      </Link>
                    )}
                  </div>

                  {votingOpen && (
                    <span className="absolute right-5 top-14 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                      Voting
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* CTA bawah */}
        {!loading && safeEvents.length > 0 && (
          <div className="mt-12 text-center">
            <Link
              to="/klaim-akun"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-8 py-4 font-semibold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-[1.02]"
            >
              Klaim Akun Admin Pesantren
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
