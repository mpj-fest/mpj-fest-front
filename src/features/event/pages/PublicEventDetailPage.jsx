import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Ticket,
  Trophy,
  Star,
  CheckCircle2,
  Info,
} from "lucide-react";

import { eventApi } from "../api/eventApi";
import HargaTiket from "@/components/shared/HargaTiket";
import LoadingState from "@/components/shared/LoadingState";
import { useAuthStore } from "@/app/store/authStore";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { catatanKuota, rentangTanggal, satuanPeserta } from "@/lib/hargaTiket";

/**
 * Halaman detail event TERBUKA (tanpa login).
 *
 * Tombol di landing mengarah ke sini: "Lihat Tiket" untuk acara, "Lihat
 * Detail Lomba" untuk lomba. Login / Admin Pesantren baru diminta saat
 * pengunjung menekan tombol daftar di bagian bawah halaman ini.
 */
export default function PublicEventDetailPage() {
  const { slug } = useParams();
  const user = useAuthStore((state) => state.user);

  const { data, isLoading, error } = useQuery({
    queryKey: ["event-terbuka", slug],
    queryFn: () => eventApi.getTerbuka(slug),
    enabled: Boolean(slug),
  });

  const event = data?.data;

  if (isLoading) {
    return (
      <div className="pt-32">
        <LoadingState label="Memuat detail event…" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container mx-auto max-w-xl px-6 pt-32 pb-24 text-center">
        <h1 className="text-2xl font-black text-slate-900">
          Event tidak ditemukan
        </h1>
        <p className="mt-2 text-slate-500">
          Tautan mungkin sudah berubah. Silakan pilih event lain di beranda.
        </p>
        <Link
          to="/#event"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#2a7d4b] px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} /> Kembali ke daftar event
        </Link>
      </div>
    );
  }

  const isLomba = event.jenis === "lomba";
  const gelombang = event.gelombang || [];
  const addons = event.addons || [];
  const kuotaAktif = catatanKuota(event);

  // Tujuan tombol daftar: peserta yang sudah masuk langsung ke jalur daftar,
  // pengunjung baru diminta login dulu.
  const tujuanDaftar = !user
    ? "/login"
    : isLomba
    ? `/participant/daftar-lomba/${event.id}`
    : `/participant/events/${event.id}`;

  const labelDaftar = isLomba ? "Daftar Lomba" : "Beli Tiket";

  return (
    <div className="bg-white pt-24 pb-24">
      <div className="container mx-auto max-w-5xl px-6">
        <Link
          to="/#event"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-700"
        >
          <ArrowLeft size={16} /> Semua acara &amp; lomba
        </Link>

        {/* HERO */}
        <div className="mt-6 grid gap-8 md:grid-cols-[300px_1fr]">
          {event.poster_url ? (
            <img
              src={event.poster_url}
              alt={`Poster ${event.nama}`}
              className="aspect-square w-full rounded-3xl border border-slate-200 bg-slate-50 object-contain"
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center rounded-3xl bg-emerald-50">
              <Star size={48} className="text-emerald-300" />
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {isLomba ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-amber-200">
                  <Trophy size={12} /> Lomba
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <Star size={12} /> Acara Utama
                </span>
              )}

              <span className="text-xs font-semibold text-slate-500">
                {isLomba ? "Lomba" : "Non Lomba"} · {event.kuota}{" "}
                {satuanPeserta(event)} · Daftar via Admin Pesantren
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
              {event.nama}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-lg font-bold text-emerald-800">
              <CalendarDays size={18} className="shrink-0" />
              {rentangTanggal(event.waktu_mulai, event.waktu_selesai)}
            </p>

            <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={15} className="shrink-0 text-green-600" />
              {event.lokasi || "Jawa Timur"}
            </p>

            {event.deskripsi && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {event.deskripsi}
              </p>
            )}

            {event.kategori_pemenang?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {event.kategori_pemenang.map((juara) => (
                  <span
                    key={juara}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
                  >
                    <Trophy size={11} /> {juara}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_340px]">
          {/* KIRI: ketentuan & jadwal */}
          <div className="space-y-6">
            {isLomba && (
              <section className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6">
                <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-800">
                  <Info size={16} /> Ketentuan lomba
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-amber-900">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    Didaftarkan oleh Admin Pesantren masing-masing lembaga.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    {event.keterangan_karya ||
                      "Jumlah karya per pesantren tidak dibatasi."}
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    Karya ditutup {formatTanggal(event.waktu_selesai)}.
                  </li>
                </ul>
              </section>
            )}

            {gelombang.length > 0 && (
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
                  Tahapan harga tiket
                </h2>

                <ul className="mt-4 space-y-2">
                  {gelombang.map((tier) => (
                    <li
                      key={tier.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm ${
                        event.harga_info?.label === tier.nama
                          ? "bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-200"
                          : "bg-slate-50 text-slate-600"
                      }`}
                    >
                      <span>
                        {tier.nama}
                        {tier.mulai && tier.selesai
                          ? ` · ${formatTanggal(tier.mulai)} – ${formatTanggal(tier.selesai)}`
                          : tier.kuota
                          ? ` · kuota ${tier.kuota}`
                          : ""}
                      </span>
                      <span className="font-bold">
                        {formatRupiah(tier.harga)}
                      </span>
                    </li>
                  ))}
                </ul>

                {kuotaAktif && (
                  <p className="mt-3 text-xs text-slate-500">{kuotaAktif}</p>
                )}
              </section>
            )}

            {addons.length > 0 && (
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
                  Tambahan pilihan (opsional)
                </h2>
                <ul className="mt-3 divide-y divide-slate-100">
                  {addons.map((addon) => (
                    <li
                      key={addon.id}
                      className="flex items-center justify-between gap-3 py-2 text-sm text-slate-600"
                    >
                      <span>{addon.nama}</span>
                      <span className="font-bold text-slate-800">
                        {formatRupiah(addon.harga)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* KANAN: harga + CTA */}
          <aside className="md:sticky md:top-28 md:self-start">
            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white p-6 shadow-sm">
              <HargaTiket event={event} variant="detail" />

              {kuotaAktif && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                  <Users size={13} /> {kuotaAktif}
                </p>
              )}

              <Link
                to={tujuanDaftar}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
              >
                <Ticket size={16} /> {labelDaftar}
              </Link>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
                {user
                  ? "Anda sudah masuk. Lanjutkan pendaftaran dari portal peserta."
                  : isLomba
                  ? "Login dengan akun Admin Pesantren untuk mendaftarkan lembaga."
                  : "Login atau klaim akun anggota untuk membeli tiket."}
              </p>

              {event.pendaftaran_dibuka === false &&
                event.alasan_pendaftaran_tutup && (
                  <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                    {event.alasan_pendaftaran_tutup}
                  </p>
                )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
