import { Link } from "react-router-dom";
import { Route, ArrowRight, Sparkles } from "lucide-react";

import { REGISTRATION_STEPS } from "@/features/registration/registrationSteps";

export default function StepsSection() {
  return (
    <section id="alur" className="relative overflow-hidden bg-white py-12 sm:py-16 scroll-mt-24">
      {/* dekorasi */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-green-100/50 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-yellow-100/40 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-6">
        {/* HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Route size={15} />
            Alur Pendaftaran
          </span>

          <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Daftar dalam 5 Langkah Mudah
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Dari membuat akun sampai mendapatkan sertifikat — semua bisa kamu
            selesaikan secara online.
          </p>

          {/* Dua jalur peserta (revisi major: lomba = lembaga, non-lomba = anggota) */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/klaim-akun"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              Anggota — akun dari Admin Pesantren
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              Admin Pesantren — klaim akun, daftarkan anggota
            </Link>
          </div>
        </div>

        {/* STEPS */}
        <div className="relative mt-16">
          {/* garis penghubung (desktop) */}
          <div
            className="pointer-events-none absolute left-[10%] right-[10%] top-8 hidden h-1 rounded-full lg:block"
            style={{
              background:
                "linear-gradient(90deg, #256a4a, #2a7d4b, #359769)",
              opacity: 0.25,
            }}
          />

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {REGISTRATION_STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.title} className="relative text-center">
                  {/* lingkaran nomor */}
                  <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30">
                    <Icon size={26} />
                  </div>

                  <p className="mt-5 text-[11px] font-black uppercase tracking-[0.2em] text-green-600">
                    Langkah {index + 1}
                  </p>

                  <h3 className="mt-1.5 text-lg font-black text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-2 max-w-[220px] text-sm leading-relaxed text-slate-500">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            to="/klaim-akun"
            className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
          >
            <Sparkles size={18} />
            Mulai Daftar Sekarang
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <p className="mt-4 text-sm text-slate-400">
            Sudah punya akun?{" "}
            <Link to="/login" className="inline-flex min-h-11 items-center px-1 font-bold text-green-600 hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
