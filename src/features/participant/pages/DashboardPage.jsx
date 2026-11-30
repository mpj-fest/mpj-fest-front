import { Link } from "react-router-dom";
import { useAuthStore } from "@/app/store/authStore";

import ParticipantStats from "../components/ParticipantStats";
import QuickAction from "../components/QuickAction";
import RegistrationProgress from "../components/RegistrationProgress";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import { Sparkles, Info, UserPlus } from "lucide-react";

import { useMyRegistrations } from "@/features/registration/hooks/useMyRegistrations";
import TotalTagihanCard from "@/features/payments/components/TotalTagihanCard";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: festivalData } = useActiveFestival();
  const festival =
    festivalData?.data?.status === "published" ? festivalData.data : null;

  const { data: registrationData, isLoading } = useMyRegistrations();

  // Fase G: bedakan tampilan Admin Pesantren vs anggota biasa
  const { data: institutionData } = useMyInstitutions({
    enabled: user?.role === "peserta",
  });

  const isAdminPesantren = (institutionData?.data || []).some(
    (item) => item.is_admin_lembaga,
  );

  const adaLembaga = (institutionData?.data || []).length > 0;

  const registrations = registrationData?.data || [];

  const totalEvents = registrations.length;

  const paidCount = registrations.filter(
    (r) => r.status_pembayaran === "settlement",
  ).length;

  const certificateCount = registrations.filter(
    (r) => r.nomor_sertifikat !== null,
  ).length;

  return (
    <div className="space-y-8">
      {/* HEADER (SAMAKAN STYLE SUPER ADMIN) */}
      <div
        className="
          relative
          overflow-hidden

          rounded-[32px]

          border

          p-8
          md:p-10
        "
        style={{
          background: "linear-gradient(135deg,#ffffff,#eef7f0)",
          borderColor: "rgba(37,106,74,.08)",
        }}
      >
        {/* glow */}
        <div
          className="
            absolute
            right-0
            top-0
            h-48
            w-48
            rounded-full
            blur-3xl
          "
          style={{
            background: "rgba(42,125,75,.15)",
          }}
        />

        <div
          className="
            absolute
            bottom-0
            left-0
            h-40
            w-40
            rounded-full
            blur-3xl
          "
          style={{
            background: "rgba(228,185,58,.12)",
          }}
        />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Sparkles size={15} />
            {festival?.nama}
          </span>

          <h1
            className="
              mt-4
              text-4xl
              md:text-5xl
              font-black
            "
            style={{
              color: "#256a4a",
            }}
          >
            {isAdminPesantren ? "Dashboard Pesantren" : "Dashboard Saya"}
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            Selamat datang, {user?.nama}.{" "}
            {isAdminPesantren
              ? "Kelola anggota pesantren Anda lewat menu Kelola Anggota, lalu pantau tiket & sertifikat anggota di sini."
              : "Tiket dan sertifikat Anda dapat dilihat di menu Tiket Saya dan Sertifikat."}
          </p>
        </div>
      </div>

      {/* INFO RINGKAS — pengguna awam tahu harus apa */}
      {!isLoading && (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <Info size={16} className="mt-0.5 shrink-0 text-[#2a7d4b]" />

          {isAdminPesantren ? (
            <p>
              <strong className="text-slate-800">Alur singkat Admin Pesantren:</strong>{" "}
              (1) buatkan akun anggota, (2) daftarkan anggota ke kegiatan, (3)
              unggah bukti bayar bila diminta, (4) bagikan tiket/QR ke anggota.
            </p>
          ) : user?.status_anggota === "umum" ? (
            <p>
              <strong className="text-slate-800">
                Anda masuk sebagai peserta umum.
              </strong>{" "}
              Akun ini Anda daftarkan sendiri, jadi belum terhubung ke
              lembaga/pesantren mana pun. Karena itu Anda hanya dapat mengikuti{" "}
              <strong>event yang dibuka untuk umum</strong> — untuk kegiatan
              lembaga atau lomba, pendaftarannya dilakukan Admin Pesantren.
            </p>
          ) : (
            <p>
              <strong className="text-slate-800">Akun Anda dibuatkan Admin Pesantren.</strong>{" "}
              Saat hadir di lokasi, buka menu <strong>Tiket Saya</strong> dan
              tunjukkan QR untuk absen. Bila Anda anggota perwakilan lomba, menu karya akan muncul
              di Event Saya.
            </p>
          )}
        </div>
      )}

      {/* HALAMAN PEMBUKA ANGGOTA — jelaskan siapa yang mendaftarkan */}
      {!isLoading && !isAdminPesantren && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-sm text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <UserPlus size={18} className="mt-0.5 shrink-0" />
            <p>
              <strong>Pendaftaran dilakukan Admin Pesantren Anda.</strong>{" "}
              {adaLembaga
                ? "Anda tidak perlu mendaftar sendiri — kirim permintaan ke pengelola pesantren lewat tombol di samping."
                : "Akun ini belum terhubung ke pesantren. Anda tetap bisa mengikuti event yang dibuka untuk umum."}
            </p>
          </div>

          <Link
            to={adaLembaga ? "/participant/minta-didaftarkan" : "/participant/events"}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {adaLembaga ? "Minta Didaftarkan" : "Lihat Event Umum"}
          </Link>
        </div>
      )}

      {/* TOTAL TAGIHAN — satu kali transfer untuk semua lomba */}
      {!isLoading && <TotalTagihanCard />}

      {/* PROGRES ALUR PENDAFTARAN */}
      {!isLoading && (
        <RegistrationProgress
          registrations={registrations}
          isAdminPesantren={isAdminPesantren}
        />
      )}

      {/* STATS */}
      <ParticipantStats
        totalEvents={totalEvents}
        paidCount={paidCount}
        certificateCount={certificateCount}
      />

      {/* QUICK ACTION */}
      <QuickAction />
    </div>
  );
}
