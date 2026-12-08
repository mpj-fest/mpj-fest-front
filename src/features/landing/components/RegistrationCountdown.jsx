import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, Sparkles } from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { formatRangeTanggal, tanggalLokalYmd } from "@/lib/format";

/**
 * "2026-12-05T17:00:00.000000Z" (= 6 Des 00.00 WIB) → awal/akhir HARI lokal.
 * Tanggal diambil dari zona waktu perangkat dulu, bukan slice string ISO,
 * supaya hitungan mundur tidak berhenti sehari lebih awal.
 */
const awalHari = (nilai) => {
  const ymd = tanggalLokalYmd(nilai);
  return ymd ? new Date(`${ymd}T00:00:00`) : null;
};

const akhirHari = (nilai) => {
  const ymd = tanggalLokalYmd(nilai);
  return ymd ? new Date(`${ymd}T23:59:59`) : null;
};

const dua = (n) => String(Math.max(0, n)).padStart(2, "0");

/**
 * Hitung mundur jendela pendaftaran — datanya diambil dari timeline festival
 * (baris yang memuat kata "Pendaftaran"), jadi panitia bisa menggeser tanggalnya
 * sendiri lewat menu Super Admin → Timeline Kegiatan.
 */
export default function RegistrationCountdown() {
  const { data } = useActiveFestival();
  const timelines = data?.data?.timelines ?? [];

  const baris = timelines.find((t) => /pendaftaran/i.test(t.judul ?? ""));
  const mulai = awalHari(baris?.tanggal_mulai);
  const tutup = akhirHari(baris?.tanggal_selesai);

  const [sekarang, setSekarang] = useState(() => Date.now());

  useEffect(() => {
    if (!tutup) return undefined;

    const id = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(id);
  }, [tutup]);

  if (!baris || !tutup) return null;

  const belumBuka = mulai ? sekarang < mulai.getTime() : false;
  const sudahTutup = sekarang > tutup.getTime();
  const selisih = Math.max(0, (belumBuka ? mulai.getTime() : tutup.getTime()) - sekarang);

  const kotak = [
    { nilai: Math.floor(selisih / 86400000), label: "Hari" },
    { nilai: Math.floor((selisih % 86400000) / 3600000), label: "Jam" },
    { nilai: Math.floor((selisih % 3600000) / 60000), label: "Menit" },
    { nilai: Math.floor((selisih % 60000) / 1000), label: "Detik" },
  ];

  const statusTeks = sudahTutup
    ? "Pendaftaran telah ditutup"
    : belumBuka
      ? "Pendaftaran segera dibuka"
      : "Pendaftaran sedang dibuka";

  return (
    <section className="relative py-10">
      <div className="container mx-auto px-6">
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#2a7d4b] via-[#256a4a] to-[#1c5039] p-4 text-white shadow-[0_24px_60px_rgba(42,125,75,0.28)] sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#e4b93a]/20 blur-3xl" />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-bold">
                <Sparkles size={13} />
                {statusTeks}
              </span>

              <h2 className="mt-4 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                {sudahTutup ? "Terima kasih atas partisipasinya" : baris.judul}
              </h2>

              <p className="mt-2 flex items-center gap-2 text-sm text-white/85">
                <CalendarClock size={15} className="shrink-0" />
                {formatRangeTanggal(baris.tanggal_mulai, baris.tanggal_selesai)}
              </p>

              {!sudahTutup ? (
                <p className="mt-3 text-sm text-white/80">
                  {belumBuka
                    ? "Pendaftaran akan dibuka dalam:"
                    : "Batas akhir pendaftaran & pengumpulan karya tinggal:"}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              {!sudahTutup ? (
                <div className="grid w-full max-w-xs grid-cols-4 gap-1.5 sm:gap-2">
                  {kotak.map((k) => (
                    <div
                      key={k.label}
                      className="min-w-0 rounded-xl bg-white/15 px-1 py-3 text-center backdrop-blur"
                    >
                      <p className="text-2xl font-black leading-none tabular-nums text-white sm:text-3xl">
                        {dua(k.nilai)}
                      </p>
                      <p className="mt-1.5 text-[11px] font-bold uppercase tracking-normal text-white/85">
                        {k.label}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              {!sudahTutup ? (
                <Link
                  to="/kegiatan"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-[#1c5039] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  Lihat Lomba &amp; Daftar
                  <ArrowRight size={16} />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
