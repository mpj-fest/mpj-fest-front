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
  Star,
} from "lucide-react";

import usePublicEvents from "@/hooks/usePublicEvents";
import LoadingState from "@/components/shared/LoadingState";
import HargaTiket from "@/components/shared/HargaTiket";
import { formatTanggal } from "@/lib/format";
import { rentangTanggal, satuanPeserta } from "@/lib/hargaTiket";

/**
 * Dua bagian terpisah: Acara Utama (non-lomba, mis. Halaqah & Malam Puncak)
 * ditonjolkan dengan tanggal lengkap, lalu lomba dalam grid sendiri.
 *
 * Tombolnya mengikuti isi: "Lihat Tiket" untuk acara, "Lihat Detail Lomba"
 * untuk lomba. Login baru diminta di halaman detail saat lanjut daftar.
 */
export default function EventSection() {
  const { events, loading } = usePublicEvents("all");
  const safeEvents = Array.isArray(events) ? events : [];

  const acaraUtama = safeEvents.filter((event) => event.jenis !== "lomba");
  const lomba = safeEvents.filter((event) => event.jenis === "lomba");

  return (
    <section id="event" className="relative overflow-hidden py-12 sm:py-16 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-72 w-[600px] -translate-x-1/2 rounded-full bg-green-100/50 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={15} />
            Acara &amp; Lomba
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Acara Utama &amp; Lomba MPJ Fest
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Halaqah Media &amp; Malam Puncak jadi acara utamanya, lomba-lomba
            festival ada di bagian tersendiri.
            <span className="mt-2 block text-sm text-slate-500">
              Semua peserta didaftarkan oleh <strong>Admin Pesantren</strong> —
              lomba per lembaga, acara per anggota. Harga tiket dan detail
              lomba bisa dibaca dulu, login baru diminta saat lanjut daftar.
            </span>
          </p>
        </div>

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
          <>
            {/* ============ ACARA UTAMA ============ */}
            {acaraUtama.length > 0 && (
              <div className="mt-14 space-y-6">
                <div className="flex items-center gap-2">
                  <Star size={18} className="text-amber-500" />
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">
                    Acara Utama
                  </h3>
                </div>

                {acaraUtama.map((event) => (
                  <div
                    key={event.id}
                    className="relative overflow-hidden rounded-[32px] border border-emerald-100 bg-gradient-to-br from-emerald-50/80 via-white to-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] sm:p-8"
                  >
                    <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2a7d4b] via-[#e4b93a] to-[#2a7d4b]" />

                    <div className="grid gap-6 md:grid-cols-[220px_1fr] md:items-start lg:grid-cols-[280px_1fr]">
                      {event.poster_url ? (
                        <img
                          src={event.poster_url}
                          alt={`Poster ${event.nama}`}
                          loading="lazy"
                          className="aspect-square w-full rounded-2xl border border-white bg-white object-contain shadow-sm"
                        />
                      ) : (
                        <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-emerald-50">
                          <Star size={40} className="text-emerald-300" />
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            <Star size={12} /> Acara Utama
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            Non Lomba
                          </span>
                        </div>

                        <h3 className="mt-3 text-2xl font-black leading-tight text-slate-900 sm:text-3xl">
                          {event.nama}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-base font-bold text-emerald-800">
                          <CalendarDays size={16} className="shrink-0" />
                          {rentangTanggal(event.waktu_mulai, event.waktu_selesai)}
                        </p>

                        <p className="mt-2 text-sm font-medium text-slate-500">
                          Non Lomba · {event.kuota} {satuanPeserta(event)} ·
                          Daftar via Admin Pesantren
                        </p>

                        {event.deskripsi && (
                          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                            {event.deskripsi}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-green-600" />
                            {event.lokasi || "Jawa Timur"}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Users size={14} className="text-green-600" />
                            Kuota {event.kuota} {satuanPeserta(event)}
                          </span>
                        </div>

                        <div className="mt-6 flex flex-col gap-4 border-t border-emerald-100 pt-5 sm:flex-row sm:items-end sm:justify-between">
                          <HargaTiket event={event} variant="detail" />

                          <div className="flex flex-wrap items-center gap-2">
                            {event.voting_status === "open" && (
                              <Link
                                to={`/v/${event.slug}`}
                                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-green-300 hover:text-green-700"
                              >
                                <Vote size={16} />
                                Vote
                              </Link>
                            )}

                            <Link
                              to={`/event/${event.slug}`}
                              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.03]"
                            >
                              <Ticket size={16} />
                              Lihat Tiket
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ============ LOMBA ============ */}
            {lomba.length > 0 && (
              <div className="mt-16">
                <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-200 pt-10">
                  <div>
                    <div className="flex items-center gap-2">
                      <Trophy size={18} className="text-amber-500" />
                      <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">
                        Lomba
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      Didaftarkan Admin Pesantren, satu lembaga satu karya.
                    </p>
                  </div>

                  <span className="text-xs font-semibold text-slate-400">
                    {lomba.length} lomba
                  </span>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {lomba.map((event) => (
                    <div
                      key={event.id}
                      className="group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
                    >
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#e4b93a] to-[#c88f1e]" />

                      {event.poster_url && (
                        <img
                          src={event.poster_url}
                          alt={`Poster ${event.nama}`}
                          loading="lazy"
                          className="mb-5 aspect-square w-full rounded-2xl bg-slate-50 object-contain"
                        />
                      )}

                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                          <Trophy size={12} /> Lomba
                        </span>

                        {event.voting_status === "open" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                            Voting
                          </span>
                        )}
                      </div>

                      <h4 className="mt-4 text-xl font-black text-slate-900 transition group-hover:text-green-700">
                        {event.nama}
                      </h4>

                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        Lomba · {event.kuota} {satuanPeserta(event)} · Daftar via
                        Admin Pesantren
                      </p>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                        {event.deskripsi}
                      </p>

                      {(event.kategori_pemenang || []).length > 0 && (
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
                          <CalendarDays
                            size={14}
                            className="shrink-0 text-green-600"
                          />
                          Tutup {formatTanggal(event.waktu_selesai)}
                        </p>
                      </div>

                      <div className="mt-auto flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-end sm:justify-between">
                        <HargaTiket event={event} variant="card" />

                        <div className="flex flex-wrap items-center gap-2">
                          {event.voting_status === "open" && (
                            <Link
                              to={`/v/${event.slug}`}
                              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-green-300 hover:text-green-700"
                            >
                              <Vote size={16} />
                              Vote
                            </Link>
                          )}

                          <Link
                            to={`/event/${event.slug}`}
                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-green-300 hover:text-green-700"
                          >
                            <ArrowRight size={16} />
                            Lihat Detail Lomba
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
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
