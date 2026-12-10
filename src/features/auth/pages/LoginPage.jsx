import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ChevronDown } from "lucide-react";
import HeroWave from "@/components/common/HeroWave";
import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <>
    <section className="mpj-hero-ornament mpj-hero-ornament--wide text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pt-2 pb-8 sm:px-6 sm:pb-12">
        <Helmet><title>Masuk | MPJ Fest</title></Helmet>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white hover:underline"><ArrowLeft size={16} /> Beranda</Link>
        <div className="mt-3 grid items-start gap-5 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="min-w-0 text-white lg:pt-10">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-fest-gold-light">Portal MPJ Fest</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Masuk ke akun</h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/85 sm:text-base">Daftar kegiatan, cek pembayaran, dan buka tiket Anda.</p>
          </div>
          <LoginForm />
          <details className="group min-w-0 rounded-2xl border border-white/20 bg-white/10 px-4 text-sm text-white lg:col-start-1 lg:row-start-2 lg:-mt-8">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">Bantuan masuk <ChevronDown size={16} className="shrink-0 group-open:rotate-180" /></summary>
            <ul className="space-y-2 pb-4 leading-relaxed text-white/90">
              <li><strong>Admin Pesantren:</strong> pakai NIP atau email dan sandi saat klaim akun. Belum punya NIP? <a href={import.meta.env.VITE_MPJ_APPS_URL || "https://apps.mediapondokjatim.id"} target="_blank" rel="noreferrer" className="underline underline-offset-2">Buka MPJ Apps</a>.</li>
              <li><strong>Anggota MPJ:</strong> pakai NIAM dan sandi dari Admin Pesantren. Jika lupa sandi, minta bantuan Admin Pesantren.</li>
              <li><strong>Peserta umum:</strong> pakai email. Akun umum hanya bisa ikut kegiatan yang terbuka untuk umum.</li>
            </ul>
          </details>
        </div>
      </div>
    </section>
    <HeroWave />
    </>
  );
}
