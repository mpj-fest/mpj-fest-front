import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleCheck,
  Clock,
  CircleDashed,
  CreditCard,
  FileUp,
  MapPin,
  PartyPopper,
  Route,
  ScanLine,
  Ticket,
  Building2,
} from "lucide-react";

import { REGISTRATION_STEPS } from "@/features/registration/registrationSteps";

/**
 * Status per registrasi event (mendukung peserta dengan BANYAK event).
 *
 * Penting: status KARYA tidak boleh disimpulkan dari "ada karya atau belum".
 * Dulu hanya `submissions_count` yang tersedia, sehingga begitu karya diunggah
 * labelnya terkunci di "Karya menunggu verifikasi" (dengan spinner) walaupun
 * panitia sudah memverifikasinya — itulah bug yang dilaporkan Admin Pesantren.
 * Sekarang backend mengirim `submissions_verified_count` / `submissions_pending_count`.
 */
function statusRegistrasi(r) {
  const paid = r.status_pembayaran === "settlement";
  const isLomba = (r.event?.jenis || "").toLowerCase() === "lomba";
  const jumlahKarya = Number(r.submissions_count || 0);
  const karyaTerverifikasi = Number(r.submissions_verified_count || 0) > 0;
  const cert = r.nomor_sertifikat != null;
  const scanned = Number(r.is_scanned || 0) === 1;

  if (cert) return { key: "done", label: "Sertifikat terbit", done: true };
  if (!paid)
    return {
      key: "bayar",
      label: isLomba
        ? "Menunggu pembayaran biaya lomba"
        : "Menunggu pembayaran HTM",
      done: false,
    };
  if (isLomba && jumlahKarya === 0)
    return { key: "karya", label: "Belum unggah karya", done: false };
  if (isLomba && karyaTerverifikasi)
    return { key: "terverifikasi", label: "Karya terverifikasi", done: true };
  if (isLomba && jumlahKarya > 0)
    return { key: "proses", label: "Karya menunggu verifikasi", done: false };
  if (!isLomba && !scanned)
    return { key: "hadir", label: "Belum scan presensi (hadir)", done: false };
  return { key: "proses", label: "Menunggu penerbitan sertifikat", done: false };
}

const STATUS_STYLE = {
  done: "bg-green-100 text-green-700 ring-green-200",
  terverifikasi: "bg-green-100 text-green-700 ring-green-200",
  bayar: "bg-amber-50 text-amber-700 ring-amber-200",
  karya: "bg-amber-50 text-amber-700 ring-amber-200",
  hadir: "bg-sky-50 text-sky-700 ring-sky-200",
  proses: "bg-slate-100 text-slate-500 ring-slate-200",
};

const ACTION_META = {
  bayar: { to: "/participant/payments", label: "Bayar Sekarang", icon: CreditCard },
  karya: { to: "/participant/my-events", label: "Unggah Karya", icon: FileUp },
  hadir: { to: "/participant/my-events", label: "Lihat Tiket", icon: ScanLine },
};

export default function RegistrationProgress({
  registrations = [],
  isAdminPesantren = false,
}) {
  // Satu kartu per EVENT, bukan per baris pendaftaran: kegiatan non-lomba
  // membuat satu baris per anggota dengan `order_id` yang sama, sehingga
  // dashboard menampilkan event yang sama berulang-ulang (terbaca sebagai
  // pendaftaran ganda padahal anggotanya berbeda).
  const rows = (() => {
    const peta = new Map();

    registrations.forEach((r) => {
      const isLomba = (r.event?.jenis || "").toLowerCase() === "lomba";
      const kunci = isLomba
        ? `reg:${r.id}`
        : `ev:${r.event_id ?? r.event?.id ?? r.id}:${r.order_id || r.id}`;
      const ada = peta.get(kunci);

      if (!ada) {
        peta.set(kunci, { reg: r, jumlah: 1 });
        return;
      }

      ada.jumlah += 1;
      // wakil kartu: baris yang sudah punya sertifikat / sudah lunas lebih dulu
      const skor = (x) =>
        (x.nomor_sertifikat != null ? 2 : 0) +
        (x.status_pembayaran === "settlement" ? 1 : 0);
      if (skor(r) > skor(ada.reg)) ada.reg = r;
    });

    return [...peta.values()].map(({ reg, jumlah }) => ({
      reg,
      jumlah,
      status: statusRegistrasi(reg),
    }));
  })();

  const totalEvents = rows.length;

  const paidCount = rows.filter((x) => x.reg.status_pembayaran === "settlement")
    .length;
  const allPaid = totalEvents > 0 && paidCount === totalEvents;

  const lombaTotal = rows.filter((x) =>
    (x.reg.event?.jenis || "").toLowerCase() === "lomba",
  ).length;
  const lombaSubmitted = rows.filter(
    (x) =>
      (x.reg.event?.jenis || "").toLowerCase() === "lomba" &&
      Number(x.reg.submissions_count || 0) > 0,
  ).length;

  const certCount = rows.filter((x) => x.reg.nomor_sertifikat != null).length;
  const allCert = totalEvents > 0 && certCount === totalEvents;

  const karyaDone = lombaTotal === 0 || lombaSubmitted === lombaTotal;
  const stepDone = [true, totalEvents > 0, allPaid, karyaDone, allCert];

  const doneCount = stepDone.filter(Boolean).length;
  const allDone = totalEvents > 0 && allCert;
  const progress = Math.round((doneCount / 5) * 100);

  const needAction = rows.filter((x) =>
    ["bayar", "karya", "hadir"].includes(x.status.key),
  );
  // Termasuk "terverifikasi": karyanya sudah lolos verifikasi, tapi panitia
  // masih harus menerbitkan sertifikat — jadi masih relevan disebut diproses.
  const inProses = rows.filter((x) =>
    ["proses", "terverifikasi"].includes(x.status.key),
  );

  // ringkasan chip per langkah (mendukung banyak event)
  const STEP_SUMMARY = [
    null,
    totalEvents > 0 ? `${totalEvents} event` : null,
    totalEvents > 0 ? (allPaid ? "Lunas semua" : `${paidCount}/${totalEvents} lunas`) : null,
    lombaTotal > 0 ? (karyaDone ? `${lombaSubmitted}/${lombaTotal} karya` : `${lombaSubmitted}/${lombaTotal} karya`) : "Tidak ada lomba",
    totalEvents > 0 ? (allCert ? "Lengkap" : `${certCount}/${totalEvents} terbit`) : null,
  ];

  const STEP_CHIP_OK = [true, true, allPaid, karyaDone, allCert];

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white p-6 shadow-sm md:p-8">
      {/* glow */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
        style={{ background: "rgba(42,125,75,.10)" }}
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
            {totalEvents === 0
              ? "Kamu belum mendaftar ke event mana pun — yuk mulai!"
              : allDone
                ? "Semua event selesai — selamat! 🎉"
                : `${totalEvents} event terdaftar · ${needAction.length} masih butuh aksi.`}
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-1.5 text-sm font-black ${
            allDone
              ? "bg-green-100 text-green-700"
              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          }`}
        >
          {doneCount}/5 selesai
        </span>
      </div>

      {/* PROGRESS BAR */}
      <div className="relative mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2a7d4b] via-[#2a7d4b] to-[#2a7d4bcc] transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* STEPS */}
      <div className="relative mt-8">
        <div className="pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-0.5 bg-slate-200 lg:block" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {REGISTRATION_STEPS.map((step, index) => {
            const Icon = step.icon;
            const done = stepDone[index];
            const summary = STEP_SUMMARY[index];

            return (
              <div key={step.title} className="relative text-center">
                <div
                  className={`relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${
                    done
                      ? "bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30"
                      : totalEvents === 0 && index > 1
                        ? "bg-slate-100 text-slate-400"
                        : "bg-white text-amber-500 shadow-[0_0_0_2px_#f59e0b] ring-4 ring-amber-100"
                  }`}
                >
                  {done ? (
                    <CircleCheck size={26} />
                  ) : (
                    <Icon size={22} />
                  )}
                </div>

                <p
                  className={`mt-4 text-[11px] font-black uppercase tracking-[0.18em] ${
                    done ? "text-green-600" : "text-slate-400"
                  }`}
                >
                  Langkah {index + 1}
                </p>

                <h3
                  className={`mt-1 text-sm font-black ${
                    done ? "text-slate-900" : "text-slate-600"
                  }`}
                >
                  {step.title}
                </h3>

                <p className="mx-auto mt-1 hidden max-w-[190px] text-xs leading-relaxed text-slate-400 md:block">
                  {step.desc}
                </p>

                {/* chip status / ringkasan */}
                <div className="mt-2">
                  {index === 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-black text-green-700 ring-1 ring-green-200">
                      <Check size={11} />
                      Selesai
                    </span>
                  ) : summary ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black ring-1 ${
                        STEP_CHIP_OK[index]
                          ? "bg-green-50 text-green-700 ring-green-200"
                          : done
                            ? "bg-green-50 text-green-700 ring-green-200"
                            : "bg-amber-50 text-amber-700 ring-amber-200"
                      }`}
                    >
                      {STEP_CHIP_OK[index] ? (
                        <Check size={11} />
                      ) : (
                        <CircleDashed size={11} />
                      )}
                      {summary}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-400">
                      Menunggu
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AKSI AWAL — jangan biarkan pengguna berhenti di "Menunggu" tanpa tombol */}
      {totalEvents === 0 && (
        <div className="relative mt-8 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-emerald-900">
            {isAdminPesantren
              ? "Belum ada event terdaftar. Mulai dari memilih lomba pesantren — satu kali daftar, satu kali bayar."
              : "Belum ada event terdaftar. Pendaftaran dilakukan Admin Pesantren Anda — kirim permintaan lewat tombol di samping."}
          </p>

          <Link
            to={
              isAdminPesantren
                ? "/participant/bundling"
                : "/participant/minta-didaftarkan"
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {isAdminPesantren ? "Daftar Sekarang" : "Minta Didaftarkan"}
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* ── DAFTAR EVENT + AKSI ── */}
      {totalEvents > 0 && (
        <div className="mt-8 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">
            Status per Event ({totalEvents})
          </h3>

          <div className="grid gap-3 lg:grid-cols-2">
            {rows.map(({ reg, status, jumlah }) => {
              const meta = ACTION_META[status.key];
              const ActionIcon = meta?.icon;

              return (
                <div
                  key={reg.id}
                  className="flex flex-wrap items-start gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 transition hover:border-green-200 sm:flex-nowrap sm:items-center sm:gap-4"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      status.done
                        ? "bg-green-100 text-green-600"
                        : status.key === "proses"
                          ? "bg-slate-100 text-slate-500"
                          : "bg-amber-100 text-amber-600"
                    }`}
                  >
                    {status.done ? (
                      <CircleCheck size={22} />
                    ) : status.key === "proses" ? (
                      <Clock size={20} />
                    ) : (
                      <CalendarDays size={20} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-900">
                      {reg.event?.nama || "Event"}
                    </p>

                    {reg.institution?.nama ? (
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-amber-700">
                        <Building2 size={11} className="shrink-0" />
                        {reg.institution.nama}
                        {reg.pic?.nama || reg.peserta_nama || reg.user?.nama
                          ? ` · Anggota: ${reg.pic?.nama || reg.peserta_nama || reg.user?.nama}`
                          : ""}
                      </p>
                    ) : (
                      <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                        <MapPin size={11} className="shrink-0" />
                        {reg.event?.lokasi || "Jawa Timur"}
                      </p>
                    )}
                  </div>

                  <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:shrink-0 sm:items-end">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black ring-1 ${STATUS_STYLE[status.key]}`}
                    >
                      {status.done && <Check size={11} />}
                      {status.label}
                      {jumlah > 1 ? ` · ${jumlah} anggota` : ""}
                    </span>

                    {meta && (
                      <Link
                        to={meta.to}
                        className="inline-flex items-center gap-1.5 text-xs font-black text-green-700 transition hover:text-green-800"
                      >
                        {ActionIcon && <ActionIcon size={13} />}
                        {meta.label}
                        <ArrowRight size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {inProses.length > 0 && (
            <p className="flex items-center gap-2 px-1 pt-1 text-xs text-slate-500">
              <Ticket size={13} />
              {inProses.length} event sedang diproses panitia — pantau terus
              halaman ini ya.
            </p>
          )}
        </div>
      )}

      {/* ── CALLOUT ── */}
      {totalEvents === 0 ? (
        <div
          className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border p-6"
          style={{
            borderColor: "rgba(37,106,74,.10)",
            background: "linear-gradient(135deg, #ffffff, rgba(240,253,244,.7))",
          }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="font-black text-slate-900">Belum ada event</p>
              <p className="text-sm text-slate-500">
                Mulai dengan mendaftar ke event favoritmu!
              </p>
            </div>
          </div>
          <Link
            to="/participant/events"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            Cari & Daftar Event
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : allDone ? (
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/30">
              <PartyPopper size={22} />
            </div>
            <div>
              <p className="font-black text-slate-900">
                Semua sertifikatmu sudah terbit!
              </p>
              <p className="text-sm text-slate-500">
                Unduh sertifikat digital untuk setiap event.
              </p>
            </div>
          </div>
          <Link
            to="/participant/certificates"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            Buka Sertifikat
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : needAction.length > 0 ? (
        <div
          className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border p-6"
          style={{
            borderColor: "rgba(37,106,74,.10)",
            background: "linear-gradient(135deg, #ffffff, rgba(240,253,244,.7))",
          }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e4b93a] to-[#c88f1e] text-white shadow-lg shadow-amber-400/30">
              {(() => {
                const first = rows.find((x) =>
                  ["bayar", "karya", "hadir"].includes(x.status.key),
                );
                const Meta = first ? ACTION_META[first.status.key] : null;
                const Icon = Meta?.icon || CreditCard;
                return <Icon size={22} />;
              })()}
            </div>
            <div>
              <p className="font-black text-slate-900">
                {needAction.length} event butuh aksi kamu
              </p>
              <p className="text-sm text-slate-500">
                Selesaikan langkah di atas agar sertifikatmu bisa terbit.
              </p>
            </div>
          </div>
          <Link
            to="/participant/my-events"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]"
          >
            Buka Event Saya
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="relative mt-8 flex items-center gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-200 text-slate-500">
            <Clock size={22} />
          </div>
          <div>
            <p className="font-black text-slate-800">
              Menunggu proses panitia
            </p>
            <p className="text-sm text-slate-500">
              Semua langkahmu sudah lengkap — panitia sedang memproses
              sertifikatmu.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
