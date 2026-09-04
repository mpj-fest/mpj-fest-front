import HeroSection from "@/features/landing/components/HeroSection";
import FestivalSection from "@/features/landing/components/FestivalSection";
import EventSection from "@/features/landing/components/EventSection";
import StepsSection from "@/features/landing/components/StepsSection";
import { Helmet } from "react-helmet-async";

export default function LandingPage() {
  return (
    <>
      <Helmet>
        <title>MPJ Fest | Festival Media Pondok Jawa Timur</title>
        <meta
          name="description"
          content="Festival Media Pondok Jawa Timur — ajang kreativitas santri dalam jurnalistik, fotografi, videografi, dan desain grafis."
        />
      </Helmet>

      <HeroSection />
      <FestivalSection />
      <EventSection />
      <StepsSection />
    </>
  );
}
