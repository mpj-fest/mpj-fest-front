import PageHeader from "@/components/shared/PageHeader";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/app/store/authStore";

import ParticipantStats from "../components/ParticipantStats";
import QuickAction from "../components/QuickAction";
import RegistrationProgress from "../components/RegistrationProgress";
import UlasanFestivalCard from "../components/UlasanFestivalCard";
import { useActiveFestival } from "@/features/festival/hooks/useActiveFestival";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import { Info } from "lucide-react";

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


  const registrations = registrationData?.data || [];

  const totalEvents = registrations.length;

  const paidCount = registrations.filter(
    (r) => r.status_pembayaran === "settlement",
  ).length;

  const certificateCount = registrations.filter(
    (r) => r.nomor_sertifikat !== null,
  ).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HEADER (SAMAKAN STYLE SUPER ADMIN) */}
      <PageHeader
        title={`Assalamu'alaikum, ${user?.nama || "Peserta"}`}
        description={`${festival?.nama ? `${festival.nama}. ` : ""}${
          isAdminPesantren
            ? "Daftarkan anggota, bayar tagihan, dan pantau tiket pesantren Anda di sini."
            : "Tiket, tagihan, dan sertifikat Anda ada di sini."
        }`}
      />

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
              <strong>event yang dibuka untuk umum</strong>, untuk kegiatan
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


      {/* KRITIK & SARAN: muncul setelah tiket dipindai */}
      <UlasanFestivalCard />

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
