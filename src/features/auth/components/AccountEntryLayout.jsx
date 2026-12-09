import { ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import HeroWave from "@/components/common/HeroWave";

export default function AccountEntryLayout({ title, badge, intro, children, help }) {
  return (
    <div className="mpj-public-shell flex min-h-dvh flex-col">
      <Helmet><title>{title} | MPJ Fest</title></Helmet>
      <Navbar />
      <main id="konten-utama" tabIndex={-1} className="flex min-w-0 flex-1 flex-col scroll-mt-24 wrap-anywhere">
        <div className="mpj-hero-ornament mpj-hero-ornament--compact text-white">
          <div className="mx-auto max-w-5xl px-4 pt-2 pb-6 sm:px-6 sm:pb-10">
            <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Beranda</Link>
            <p className="mt-2 text-xs font-bold tracking-widest text-fest-gold-light uppercase">{badge}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{intro}</p>
          </div>
        </div>
        <HeroWave />
        <div className="flex-1 bg-fest-canvas">
          <div className="mx-auto grid max-w-5xl items-start gap-4 px-4 py-6 sm:px-6 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:gap-6">
            <div className="min-w-0 rounded-2xl border border-green-900/12 bg-white p-4 shadow-sm sm:p-7">{children}</div>
            <aside aria-label="Bantuan akun" className="min-w-0 rounded-2xl border border-green-900/12 bg-green-100 p-4 sm:p-5">{help}</aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
