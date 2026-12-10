import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";
import HeroWave from "@/components/common/HeroWave";
import LoginForm from "../components/LoginForm";

const bantuan = [
  {
    judul: "Admin Pesantren",
    isi: "Masuk pakai NIP atau email yang dipakai saat klaim akun, lalu isi sandi yang kamu buat sendiri. NIP bisa dilihat di MPJ Apps. Kalau sandi lupa, minta reset ke pengurus MPJ lewat email di bawah.",
  },
  {
    judul: "Anggota MPJ (NIAM)",
    isi: "Masuk pakai NIAM dan sandi dari Admin Pesantren lembagamu. NIAM dipakai untuk mencocokkan data anggota, jadi angkanya harus sama dengan yang terdaftar di MPJ Apps.",
  },
  {
    judul: "Peserta umum",
    isi: "Masuk pakai email dan sandi yang kamu buat saat mendaftar. Akun umum hanya bisa ikut kegiatan yang dibuka untuk umum, dan tidak memakai NIAM atau NIP.",
  },
];

export default function LoginPage() {
  return (
    <>
    <section className="mpj-hero-ornament relative overflow-hidden pb-14 text-white sm:pb-16 lg:pb-20">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-2 sm:px-6">
        <Helmet><title>Masuk | MPJ Fest</title></Helmet>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white hover:underline"><ArrowLeft size={16} /> Beranda</Link>
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="min-w-0 text-white lg:pt-10">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-fest-gold-light">Portal MPJ Fest</p>
            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">Masuk ke akun</h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">Daftar kegiatan, cek pembayaran, dan buka tiket Anda dalam satu akun MPJ Fest.</p>
          </div>
          <LoginForm />
        </div>
      </div>
      <HeroWave className="absolute inset-x-0 bottom-0" />
    </section>

    <section aria-labelledby="bantuan-masuk" className="bg-fest-canvas">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <h2 id="bantuan-masuk" className="text-xl font-black tracking-tight text-green-900 sm:text-2xl">Bantuan masuk</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Tiga jenis akun memakai cara masuk yang berbeda. Pilih yang sesuai dengan peranmu di pesantren.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bantuan.map(({ judul, isi }) => (
            <div key={judul} className="rounded-2xl border border-green-900/10 bg-white p-5 shadow-sm">
              <h3 className="text-base font-bold text-green-900">{judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{isi}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-600">
          Tetap tidak bisa masuk? Kirim kendalamu ke <a href="mailto:media.pondokjatim@gmail.com" className="font-semibold text-green-800 underline underline-offset-2">media.pondokjatim@gmail.com</a> dengan menyertakan nama, asal pesantren, dan NIAM atau NIP. Untuk mengecek NIP dan data anggota, buka <a href={import.meta.env.VITE_MPJ_APPS_URL || "https://apps.mediapondokjatim.id"} target="_blank" rel="noreferrer" className="font-semibold text-green-800 underline underline-offset-2">MPJ Apps</a>.
        </p>
      </div>
    </section>
    </>
  );
}
