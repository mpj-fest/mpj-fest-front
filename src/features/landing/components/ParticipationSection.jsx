import { Link } from "react-router-dom";
import {
  Building2,
  UserRound,
  ArrowRight,
  CheckCircle2,
  Trophy,
  CalendarDays,
} from "lucide-react";

/**
 * Revisi major MPJ Fest 2026 — penjelasan DUA JALUR PENDAFTARAN:
 * non-lomba → peserta = ANGGOTA (individu);
 * lomba     → peserta = LEMBAGA (anggota hanya anggota perwakilan).
 */
export default function ParticipationSection() {
  return (
    <section id="jalur" className="relative overflow-hidden py-12 sm:py-16 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-green-100/50 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-yellow-100/40 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 size={15} />
            Dua Jalur Peserta
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Siapa Pesertanya?
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Semua peserta <strong>didaftarkan oleh Admin Pesantren</strong> (pengurus pesantren di MPJApps) - tidak ada pendaftaran personal. Bedanya: kegiatan non-lomba pesertanya <strong>anggota</strong>, sedangkan lomba pesertanya <strong>lembaga</strong>.
          </p>
        </div>

        {/* KARTU JALUR */}
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {/* NON-LOMBA */}
          <div className="flex flex-col rounded-[28px] border border-slate-200/70 bg-white p-7">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <CalendarDays size={13} />
              Kegiatan Non-Lomba
            </span>

            <h3 className="mt-4 flex items-center gap-2 text-2xl font-black text-slate-900">
              <UserRound size={22} className="text-[#2a7d4b]" />
              Peserta: Anggota
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Sarasehan, halaqah, multaqo, seminar, dan kegiatan sejenis.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2a7d4b]" />
                Akun anggota dibuatkan Admin Pesantren (login pakai NIAM)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2a7d4b]" />
                Bisa didaftarkan sekaligus banyak anggota dalam satu kali kirim
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2a7d4b]" />
                Setiap anggota memperoleh tiket QR sendiri untuk check-in
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2a7d4b]" />
                Kehadiran dicatat per anggota
              </li>
            </ul>

            <Link
              to="/login"
              className="group mt-7 inline-flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-green-300 hover:text-green-700"
            >
              Masuk / Lihat Kegiatan
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* LOMBA */}
          <div className="flex flex-col rounded-[28px] border border-slate-200/70 bg-white p-7">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
              <Trophy size={13} />
              Lomba / Festival Karya
            </span>

            <h3 className="mt-4 flex items-center gap-2 text-2xl font-black text-slate-900">
              <Building2 size={22} className="text-[#c88f1e]" />
              Peserta: Lembaga
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Lomba video, artikel, fotografi, desain, dan cabang karya lainnya.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#c88f1e]" />
                Satu lembaga = satu peserta lomba (per cabang)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#c88f1e]" />
                Didaftarkan oleh <strong>Admin Pesantren</strong> (pengurus pesantren)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#c88f1e]" />
                Karya, penilaian, dan hasil atas nama lembaga
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#c88f1e]" />
                Anggota dapat ditunjuk sebagai <strong>anggota perwakilan</strong> (bukan peserta)
              </li>
            </ul>

            <Link
              to="/login"
              className="group mt-7 inline-flex w-fit items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 text-sm font-bold text-white transition hover:scale-[1.02]"
            >
              Klaim Akun / Masuk Admin Pesantren
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* CATATAN */}
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-slate-500">
          Data anggota & lembaga bersumber dari <strong>MPJApps</strong> (master
          data komunitas MPJ). Admin Pesantren klaim akun dengan NIP pesantren.
        </p>
      </div>
    </section>
  );
}
