import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  CalendarDays,
  Wallet,
  Trophy,
  MapPin,
  Building2,
} from "lucide-react";

import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";

/**
 * Section FAQ (akordeon) — isinya memakai data festival yang benar-benar
 * dipakai aplikasi (timeline, biaya per lomba, kategori juara, venue), jadi
 * tidak ada informasi karangan.
 */
const DASAR = [
  {
    icon: Building2,
    tanya: "Siapa yang boleh ikut lomba MPJ Fest 2026?",
    jawab:
      "Peserta lomba adalah LEMBAGA (pesantren). Anggota/pengurus hanya bertindak sebagai perwakilan yang mengunggah karya. Untuk kegiatan non-lomba, pesertanya adalah anggota yang didaftarkan oleh Admin Pesantren.",
  },
  {
    icon: MessageCircle,
    tanya: "Bagaimana cara mendaftar?",
    jawab:
      "Pertama, pengurus pesantren melakukan Klaim Akun memakai NIP pesantren, lalu menunggu persetujuan panitia. Setelah itu di menu Kelola Anggota: (1) buatkan akun anggota, (2) daftarkan anggota ke kegiatan yang diinginkan.",
  },
  {
    icon: Wallet,
    tanya: "Berapa biaya pendaftaran lombanya?",
    jawab:
      "Literasi, Fotografi, dan Short Video: Rp100.000 untuk anggota terdaftar MPJApps dan Rp150.000 untuk non-anggota. Khusus Film Pendek: Rp150.000 untuk anggota dan Rp200.000 untuk non-anggota.",
  },
  {
    icon: Building2,
    tanya: "Berapa jumlah karya yang boleh dikirim tiap pesantren?",
    jawab:
      "Esai (Literasi), Fotografi, dan Short Video: tidak ada batasan karya tiap pesantren. Videografi (Film Pendek): maksimal 1 karya tiap pesantren. Semua lomba menerima pengumpulan karya paling lambat 30 November 2026.",
  },
  {
    icon: Trophy,
    tanya: "Apa saja kategori juaranya?",
    jawab:
      "Literasi: Terbaik I, II, dan III. Fotografi & Short Video: Juara Terbaik dan Juara Favorit. Film Pendek: Film Pendek Terbaik, Film Favorit, Skenario Terbaik, DOP Terbaik, dan Aktor Terbaik.",
  },
  {
    icon: CalendarDays,
    tanya: "Bagaimana alur penjurian Lomba Film?",
    jawab:
      "Khusus Lomba Film ada dua tahap: pemilihan 10 nominasi terbaik oleh dewan pada 1–9 Desember 2026, dilanjutkan penjurian utama pada 10–19 Desember 2026.",
  },
];

export default function FaqSection() {
  const { data } = useActiveFestival();
  const festival = data?.data;

  const daftar = [
    ...DASAR,
    {
      icon: CalendarDays,
      tanya: "Sampai kapan batas pendaftaran & pengumpulan karya?",
      jawab:
        "Pendaftaran dan pengumpulan karya dibuka 1 Oktober 2026 sampai 30 November 2026. Pastikan karya sudah terunggah sebelum periode berakhir.",
    },
    {
      icon: MapPin,
      tanya: "Di mana acaranya berlangsung?",
      jawab: `Tuan rumah MPJ Fest 2026 adalah Regional Malang, bertempat di ${
        festival?.lokasi || "PP Al Munawariyyah Bululawang, Malang"
      }. Malam penganugerahan digelar 25–27 Desember 2026.`,
    },
  ];

  const [terbuka, setTerbuka] = useState(0);

  return (
    <section id="faq" className="relative py-12 sm:py-16">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <HelpCircle size={15} />
            Tanya Jawab
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Pertanyaan yang Sering Ditanya
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Belum menemukan jawabannya? Hubungi panitia lewat tombol WhatsApp di
            dashboard.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {daftar.map((item, i) => {
            const Icon = item.icon;
            const buka = terbuka === i;

            return (
              <div
                key={item.tanya}
                className={`overflow-hidden rounded-3xl border bg-white/80 backdrop-blur transition-all duration-300 ${
                  buka
                    ? "border-emerald-200 shadow-[0_18px_44px_rgba(42,125,75,0.10)]"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <button
                  onClick={() => setTerbuka(buka ? -1 : i)}
                  aria-expanded={buka}
                  className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition ${
                      buka
                        ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30"
                        : "bg-emerald-50 text-emerald-600"
                    }`}
                  >
                    <Icon size={19} />
                  </span>

                  <span className="min-w-0 flex-1 font-bold text-slate-900">
                    {item.tanya}
                  </span>

                  <ChevronDown
                    size={19}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      buka ? "rotate-180 text-emerald-600" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    buka ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 pl-[4.75rem] text-sm leading-relaxed text-slate-600 sm:px-6 sm:pl-[5rem]">
                      {item.jawab}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-7 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-black text-slate-900">
              Masih ada yang ingin ditanyakan?
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Panitia siap membantu lewat WhatsApp.
            </p>
          </div>

          <Link
            to="/klaim-akun"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:-translate-y-0.5"
          >
            Mulai dari Klaim Akun
          </Link>
        </div>
      </div>
    </section>
  );
}
