import LoginForm from "../components/LoginForm";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  useActiveFestival,
} from "@/features/festival/hooks/useActiveFestival";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
    const { data } =
  useActiveFestival();

const festival =
  data?.data;
  return (
<>
      <Helmet>
        <title>Login | MPJ Fest</title>
      </Helmet>

    <section
  className="
    relative
    pt-10
    pb-12
    lg:min-h-[calc(100svh-88px)]
    lg:flex
    lg:items-center
    overflow-hidden
  "
>
      {/* Background Blur */}
      <div className="absolute inset-0">
        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-green-200/40 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          {/* LEFT */}
          <div>
<span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
      <Sparkles size={15} />
      {festival?.nama}
     </span>

            <h1
              className="
                mt-6
                text-6xl
                font-black
                leading-tight
                tracking-tight
                lg:text-7xl
              "
            >
              Portal Peserta
              <span className="block text-green-600">
                & Manajemen Festival
              </span>
            </h1>

            <p
              className="
                mt-8
                max-w-xl
                text-lg
                text-slate-600
              "
            >
              Akses sistem pendaftaran peserta,
              penilaian lomba, administrasi event,
              dan monitoring festival secara real-time.
            </p>

            {/* Panduan singkat untuk pengguna awam */}
            <div className="mt-8 max-w-xl space-y-3 rounded-3xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
              <p className="font-semibold text-slate-800">
                Cara masuk
              </p>

              <p className="flex gap-2">
                <span className="font-semibold text-[#2a7d4b]">1.</span>
                <span>
                  <strong>Admin Pesantren</strong> (pengurus pesantren): login
                  memakai <strong>NIP</strong> (Nomor Induk Pesantren) atau email,
                  sandi yang Anda buat saat klaim akun.
                </span>
              </p>

              <p className="flex gap-2">
                <span className="font-semibold text-[#2a7d4b]">2.</span>
                <span>
                  <strong>Anggota</strong>: login memakai <strong>NIAM</strong>{" "}
                  (Nomor Induk Anggota Media) dengan sandi awal dari Admin Pesantren (bisa minta setel ulang
                  kapan saja).
                </span>
              </p>

              <p className="flex gap-2">
                <span className="font-semibold text-[#2a7d4b]">3.</span>
                <span>
                  <strong>Peserta umum</strong> (bukan anggota MPJ): belum punya
                  akun?{" "}
                  <Link
                    to="/register"
                    className="font-semibold text-[#2a7d4b] underline"
                  >
                    Daftar di sini
                  </Link>{" "}
                  — cukup nama, email, dan sandi. Akun ini hanya bisa mengikuti{" "}
                  <strong>event tertentu</strong>, yaitu event bertanda{" "}
                  <strong>“Terbuka Untuk Semua”</strong> atau{" "}
                  <strong>“Peserta Umum”</strong>; event{" "}
                  <strong>“Khusus Anggota Aktif”</strong> tidak bisa diikuti.
                </span>
              </p>

              <p className="flex gap-2">
                <span className="font-semibold text-[#2a7d4b]">4.</span>
                <span>
                  <strong>Anggota MPJ</strong> tidak mendaftar sendiri — akun
                  dibuatkan Admin Pesantren lewat menu Kelola Pesantren. Belum
                  punya NIP?{" "}
                  <a
                    href={import.meta.env.VITE_MPJ_APPS_URL || "https://apps.mediapondokjatim.id"}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#2a7d4b] underline"
                  >
                    urus di MPJApps
                  </a>
                  .
                </span>
              </p>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex justify-center lg:justify-center">
            <LoginForm />
          </div>
        </div>
      </div>
    </section>
     </>
  );
}