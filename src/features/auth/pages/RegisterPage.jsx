import RegisterForm from "../components/RegisterForm";
import { ArrowLeft } from "lucide-react";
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
          Untuk peserta umum. Punya NIP pesantren?{" "}
          <Link
            to="/klaim-akun"
            className="font-semibold text-[#2a7d4b] underline"
          >
            Klaim Akun di sini
          </Link>
          .
        </p>

        {/* BACK BUTTON (same as ClaimAccountPage) */}
        <div className="mb-6 mt-5 flex justify-center">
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

        {/* FORM */}
        <RegisterForm />

        <p className="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#2a7d4b] underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </section>
  );
}
