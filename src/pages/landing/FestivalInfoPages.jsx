import { Helmet } from "react-helmet-async";
import HeroWave from "@/components/common/HeroWave";
import EventSection from "@/features/landing/components/EventSection";
import TimelineSection from "@/features/landing/components/TimelineSection";
import RegistrationCountdown from "@/features/landing/components/RegistrationCountdown";
import ParticipationSection from "@/features/landing/components/ParticipationSection";
import StepsSection from "@/features/landing/components/StepsSection";
import FaqSection from "@/features/landing/components/FaqSection";
import MuseumJuaraSection from "@/features/landing/components/MuseumJuaraSection";

function InfoPage({ title, description, children }) {
  return (
    <>
      <Helmet><title>{title} | MPJ Fest</title><meta name="description" content={description} /></Helmet>
      <div className="mpj-hero-ornament mpj-hero-ornament--compact text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <p className="text-xs font-bold tracking-[.22em] text-fest-gold-light">MPJ FEST</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">{description}</p>
        </div>
      </div>
      <HeroWave />
      <div className="flex-1 bg-fest-canvas">{children}</div>
    </>
  );
}

export function KegiatanPage() {
  return <InfoPage title="Lomba & Kegiatan" description="Pilih kegiatan untuk melihat syarat, biaya, dan cara mendaftar."><EventSection /></InfoPage>;
}

export function JadwalPage() {
  return <InfoPage title="Jadwal Festival" description="Tanggal pendaftaran dan rangkaian kegiatan MPJ Fest."><RegistrationCountdown /><TimelineSection /></InfoPage>;
}

export function PanduanPage() {
  return (
    <InfoPage title="Panduan Peserta" description="Dari menyiapkan akun sampai mengunggah karya atau membuka tiket.">
      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-7 sm:px-6 sm:py-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Isi panduan" className="rounded-2xl border border-green-900/12 bg-green-100 p-3 lg:sticky lg:top-6">
          <p className="px-2 pb-1 text-xs font-bold tracking-wider text-green-800 uppercase">Isi panduan</p>
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {[["jalur", "Pilih peran"], ["alur", "Langkah daftar"], ["faq", "Pertanyaan umum"]].map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center rounded-lg bg-white px-2.5 text-sm font-bold text-green-900 hover:underline lg:flex">{label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-8 sm:space-y-10"><ParticipationSection /><StepsSection /><FaqSection /></div>
      </div>
    </InfoPage>
  );
}

export function ArsipJuaraPage() {
  return <InfoPage title="Arsip Juara" description="Lihat daftar pemenang dari edisi MPJ Fest sebelumnya."><MuseumJuaraSection /></InfoPage>;
}
