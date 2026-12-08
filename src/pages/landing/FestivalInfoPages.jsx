import { Helmet } from "react-helmet-async";
import FestivalSection from "@/features/landing/components/FestivalSection";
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
      <div className="text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <p className="text-xs font-bold tracking-[.22em] text-fest-gold-light">MPJ FEST</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">{description}</p>
        </div>
      </div>
      <div className="bg-fest-canvas">{children}</div>
    </>
  );
}

export function FestivalPage() {
  return <InfoPage title="Tentang Festival" description="Kenali MPJ Fest dan komunitas media pondok pesantren se-Jawa Timur."><FestivalSection /></InfoPage>;
}

export function KegiatanPage() {
  return <InfoPage title="Lomba & Kegiatan" description="Pilih kegiatan untuk melihat syarat, biaya, dan cara mendaftar."><EventSection /></InfoPage>;
}

export function JadwalPage() {
  return <InfoPage title="Jadwal Festival" description="Tanggal pendaftaran dan rangkaian kegiatan MPJ Fest."><RegistrationCountdown /><TimelineSection /></InfoPage>;
}

export function PanduanPage() {
  return <InfoPage title="Panduan Peserta" description="Mulai dari memilih jalur yang sesuai sampai menyelesaikan pendaftaran."><ParticipationSection /><StepsSection /><FaqSection /></InfoPage>;
}

export function ArsipJuaraPage() {
  return <InfoPage title="Arsip Juara" description="Lihat daftar pemenang dari edisi MPJ Fest sebelumnya."><MuseumJuaraSection /></InfoPage>;
}
