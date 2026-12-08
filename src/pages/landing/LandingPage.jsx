import { ArrowUpRight, CalendarDays, CircleHelp, Vote } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import HeroWave from "@/components/common/HeroWave";
import HeroSection from "@/features/landing/components/HeroSection";
import { legacyHomeSections } from "@/config/publicMenu";

const links = [
  { to: "/jadwal", label: "Jadwal Festival", description: "Catat tanggal penting", icon: CalendarDays },
  { to: "/panduan", label: "Panduan Peserta", description: "Cara daftar dan ikut kegiatan", icon: CircleHelp },
  { to: "/v", label: "Voting Karya", description: "Lihat jadwal dan karya favorit", icon: Vote },
];

export default function LandingPage() {
  const { hash } = useLocation();
  const section = hash.slice(1);
  if (Object.hasOwn(legacyHomeSections, section)) return <Navigate replace to={legacyHomeSections[section]} />;

  return (
    <>
      <Helmet>
        <title>MPJ Fest | Festival Media Pondok Jawa Timur</title>
        <meta name="description" content="Festival Media Pondok Jawa Timur. Temukan lomba, kegiatan, jadwal, panduan peserta, dan voting karya santri." />
      </Helmet>
      <HeroSection />
      <HeroWave />
      <section aria-label="Pintasan festival" className="flex-1 bg-fest-canvas">
        <div className="mx-auto grid max-w-7xl gap-2 px-4 py-4 sm:grid-cols-3 sm:gap-3 sm:px-6 sm:py-5">
          {links.map(({ to, label, description, icon: Icon }) => (
            <Link key={to} to={to} className="group flex min-h-14 items-center gap-3 rounded-xl border border-green-900/10 bg-white px-3 py-2 hover:border-green-700/40 sm:px-4">
              <Icon size={19} className="shrink-0 text-green-700" aria-hidden="true" />
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-green-900">{label}</span><span className="block text-xs text-slate-600">{description}</span></span>
              <ArrowUpRight size={15} className="shrink-0 text-green-700" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
