import RegisterForm from "../components/RegisterForm";
import { ArrowLeft, Info } from "lucide-react";
import { Link } from "react-router-dom";

export default function RegisterPage() {
  return (
    <section
      className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
      py-12
  "
    >
      <div
        className="
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        "
      >
        {/* TITLE */}
        <h1
          className="
        text-3xl
        font-bold
        text-center
        mb-2
      "
        >
          Daftar Akun
        </h1>

        <p className="mb-6 text-center text-sm text-slate-500">
          Punya NIP pesantren?{" "}
          <Link
            to="/klaim-akun"
            className="font-semibold text-[#2a7d4b] underline"
          >
            Klaim Akun di sini
          </Link>
          .
        </p>

        {/* INFO — batasan pendaftaran (dikunci pemilik produk) */}
        <div className="mb-7 rounded-3xl border border-[#e4b93a]/50 bg-[#fdf8ea] p-5 text-left">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Info size={16} className="shrink-0 text-[#c88f1e]" />
            Akun ini hanya untuk Peserta Umum
          </p>

          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
            <li className="flex gap-2">
              <span className="font-semibold text-[#2a7d4b]">•</span>
              <span>
                Pendaftaran di halaman ini <strong>terbuka untuk umum</strong>,
                bukan untuk anggota MPJ.
              </span>
            </li>

            <li className="flex gap-2">
              <span className="font-semibold text-[#2a7d4b]">•</span>
              <span>
                <strong>Anggota MPJ tidak mendaftar di sini</strong> — akunnya
                dibuatkan Admin Pesantren, lalu masuk memakai NIAM.
              </span>
            </li>

            <li className="flex gap-2">
              <span className="font-semibold text-[#2a7d4b]">•</span>
              <span>
                Karena itu Anda hanya bisa mengikuti{" "}
                <strong>event tertentu</strong>, yaitu event bertanda{" "}
                <strong>“Terbuka Untuk Semua”</strong> atau{" "}
                <strong>“Peserta Umum”</strong>. Event bertanda{" "}
                <strong>“Khusus Anggota Aktif”</strong> tidak bisa diikuti akun
                ini.
              </span>
            </li>

            <li className="flex gap-2">
              <span className="font-semibold text-[#2a7d4b]">•</span>
              <span>
                Untuk <strong>lomba</strong>, pesertanya adalah{" "}
                <strong>lembaga/pesantren</strong> — pendaftarannya dilakukan
                Admin Pesantren lewat halaman Klaim Akun (NIP).
              </span>
            </li>
          </ul>
        </div>

        {/* FORM */}
        <RegisterForm />

        <p className="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center font-semibold text-[#2a7d4b] underline"
          >
            Masuk di sini
          </Link>
        </p>

        {/* BACK BUTTON (same as ClaimAccountPage) */}
        <div className="mt-5 flex justify-center">
          <Link
            to="/"
            className="
          inline-flex
          items-center
          gap-2

          text-sm
          font-medium

          text-slate-500

          transition-colors

          hover:text-green-600
        "
          >
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </section>
  );
}
