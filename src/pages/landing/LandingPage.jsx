import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import HeroSection from "@/features/landing/components/HeroSection";
import RegistrationCountdown from "@/features/landing/components/RegistrationCountdown";
import FestivalSection from "@/features/landing/components/FestivalSection";
import TimelineSection from "@/features/landing/components/TimelineSection";
import EventSection from "@/features/landing/components/EventSection";
import ParticipationSection from "@/features/landing/components/ParticipationSection";
import StepsSection from "@/features/landing/components/StepsSection";
import VotingTeaserSection from "@/features/landing/components/VotingTeaserSection";
import MuseumJuaraSection from "@/features/landing/components/MuseumJuaraSection";
import FaqSection from "@/features/landing/components/FaqSection";
import { Helmet } from "react-helmet-async";

export default function LandingPage() {
  const location = useLocation();

  // Scroll ke section saat URL membawa hash (mis. dibuka dari /login lewat
  // menu navbar "Festival" → navigasi ke "/#festival"). Tanpa ini, section
  // tidak pernah tergulir karena konten dirender setelah navigasi SPA.
  useEffect(() => {
    if (!location.hash) return;

    const id = location.hash.slice(1);
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <>
      <Helmet>
        <title>MPJ Fest | Festival Media Pondok Jawa Timur</title>
        <meta
          name="description"
          content="MPJ Fest — aplikasi pendaftaran & pengelolaan Festival Media Pondok Jawa Timur, ajang tahunan komunitas MPJ (media pondok pesantren se-Jawa Timur): lomba jurnalistik, fotografi, videografi, desain grafis, dan media digital."
        />
      </Helmet>

      <HeroSection />
      <RegistrationCountdown />
      <FestivalSection />
      <TimelineSection />
      <EventSection />
      <ParticipationSection />
      <StepsSection />
      <VotingTeaserSection />
      <MuseumJuaraSection />
      <FaqSection />
    </>
  );
}
