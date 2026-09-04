import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CircleCheck,
  PartyPopper,
  Route,
} from "lucide-react";

import { REGISTRATION_STEPS } from "@/features/registration/registrationSteps";

/**
 * Progres alur pendaftaran peserta — menandai langkah yang sudah selesai
 * berdasarkan data registrasi REAL (dari useMyRegistrations).
 */
export default function RegistrationProgress({ registrations = [] }) {
  const totalEvents = registrations.length;
  const paidAny = registrations.some(
    (r) => r.status_pembayaran === "settlement",
  );
  const submittedAny = registrations.some(
    (r) => Number(r.submissions_count || 0) > 0,
  );
  const hasLombaEvent = registrations.some(
    (r) => (r.event?.jenis || "").toLowerCase() === "lomba",
  );
  const certAny = registrations.some((r) => r.nomor_sertifikat != null);

  // [akun, daftar event, bayar, karya, sertifikat]
  const done = [
    true, // sudah login = akun ada
    totalEvents > 0,
    paidAny,
    !hasLombaEvent || submittedAny, // non-lomba = tidak wajib karya
    certAny,
  ];

  const doneCount = done.filter(Boolean).length;
  const allDone = doneCount === REGISTRATION_STEPS.length;
  const progress = Math.round((doneCount / REGISTRATION_STEPS.length) * 100);

  const nextIndex = done.findIndex((d) => !d);

  // CTA untuk langkah yang sedang berjalan
  const NEXT_ACTIONS = [
    null,
    { to: "/participant/events", label: "Cari & Daftar Event" },
    { to: "/participant/payments", label: "Lanjut ke Pembayaran" },
    { to: "/participant/my-events", label: "Unggah Karya" },
    { to: "/participant/certificates", label: "Lihat Sertifikat" },
  ];

  const nextAction = nextIndex >= 0 ? NEXT_ACTIONS[nextIndex] : null;

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white p-6 shadow-sm md:p-8">
      {/* glow */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
        style={{ background: "rgba(34,197,94,.10)" }}
      />

      {/* HEADER */}
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
            <Route size={14} />
            Alur Pendaftaran
          </span>

          <h2 className="mt-3 text-xl font-black text-slate-900 md:text-2xl">
            Progres Pendaftaranmu
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {allDone
              ? "Semua langkah selesai — selamat! 🎉"
              : `Tinggal ${REGISTRATION_STEPS.length - doneCount} langkah lagi menuju sertifikatmu.`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-4 py-1.5 text-sm font-black ${
              allDone
                ? "bg-green-100 text-green-700"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
            }`}
          >
            {doneCount}/{REGISTRATION_STEPS.length} selesai
          </span>
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="relative mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-green-500 via-emerald-500 to-lime-500 transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* STEPS */}
      <div className="relative mt-8">
        {/* garis penghubung (desktop) */}
        <div className="pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-0.5 bg-slate-200 lg:block" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {REGISTRATION_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isDone = done[index];
            const isNext = index === nextIndex;

            return (
              <div key={step.title} className="relative text-center">
                {/* indikator */}
                <div
                  className={`relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${
                    isDone
                      ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                      : isNext
                        ? "bg-white text-green-600 shadow-[0_0_0_2px_#22c55e] ring-4 ring-green-100"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {isDone ? (
                    <CircleCheck size={26} />
                  ) : (
                    <Icon
                      size={22}
                      className={isNext ? "animate-pulse" : ""}
                    />
                  )}
                </div>

                <p
                  className={`mt-4 text-[10px] font-black uppercase tracking-[0.18em] ${
                    isDone
                      ? "text-green-600"
                      : isNext
                        ? "text-amber-600"
                        : "text-slate-400"
                  }`}
                >
                  Langkah {index + 1}
                </p>

                <h3
                  className={`mt-1 text-sm font-black ${
                    isDone || isNext
                      ? "text-slate-900"
                      : "text-slate-500"
                  }`}
                >
                  {step.title}
                </h3>

                <p className="mx-auto mt-1 hidden max-w-[190px] text-xs leading-relaxed text-slate-400 md:block">
                  {step.desc}
                </p>

                {/* chip status */}
                <div className="mt-2">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-black text-green-700 ring-1 ring-green-200">
                      <Check size={11} />
                      Selesai
                    </span>
                  ) : isNext ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black text-amber-700 ring-1 ring-amber-200">
                      Sedang di sini
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black text-slate-400">
                      Menunggu
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CALLOUT LANGKAH BERIKUTNYA */}
      {allDone ? (
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30">
              <PartyPopper size={22} />
            </div>

            <div>
              <p className="font-black text-slate-900">
                Selamat, semua langkah telah selesai!
              </p>
              <p className="text-sm text-slate-500">
                Sertifikat digitalmu sudah bisa diunduh.
              </p>
            </div>
          </div>

          <Link
            to="/participant/certificates"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-lime-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            Unduh Sertifikat
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        nextAction && (
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border p-6"
            style={{
              borderColor: "rgba(6,70,34,.10)",
              background:
                "linear-gradient(135deg, #ffffff, rgba(240,253,244,.7))",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-lg shadow-amber-400/30">
                {(() => {
                  const Icon = REGISTRATION_STEPS[nextIndex].icon;
                  return <Icon size={22} />;
                })()}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Langkah {nextIndex + 1} · {REGISTRATION_STEPS[nextIndex].title}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">
                  {REGISTRATION_STEPS[nextIndex].desc}
                </p>
              </div>
            </div>

            <Link
              to={nextAction.to}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-lime-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
            >
              {nextAction.label}
              <ArrowRight size={16} />
            </Link>
          </div>
        )
      )}
    </div>
  );
}
