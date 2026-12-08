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
      <section aria-labelledby="tentang-mpj" className="bg-fest-canvas">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 pt-9 pb-5 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-12">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-green-700">Kenali festival</p>
            <h2 id="tentang-mpj" className="text-3xl font-black tracking-tight text-green-900 sm:text-4xl">Tentang MPJ Fest</h2>
          </div>
          <div className="max-w-2xl space-y-3 text-base leading-relaxed text-slate-700 lg:border-l lg:border-green-900/15 lg:pl-8">
            <p>MPJ Fest adalah Festival Media Pondok Jawa Timur, tempat santri dan pengelola media pesantren bertemu, berbagi pengalaman, dan menampilkan karya.</p>
            <p>Rangkaiannya mencakup lomba karya media, Halaqah Media, dan malam penganugerahan. Lihat detail kegiatan untuk mengetahui jadwal, syarat, dan cara ikut.</p>
          </div>
        </div>
      </section>
      <section aria-label="Pintasan festival" className="flex-1 bg-fest-canvas pb-6 sm:pb-9">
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
