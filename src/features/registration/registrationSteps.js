import { UserPlus, Ticket, CreditCard, FileUp, Award } from "lucide-react";

/**
 * Definisi 5 langkah alur pendaftaran event MPJ Fest.
 * Dipakai bersama: landing page (informatif) & dashboard peserta (completion).
 *
 * Catatan revisi major 2026:
 * - NON-LOMBA → peserta = anggota (mendaftar sendiri, atau didaftarkan Admin Pesantren)
 * - LOMBA     → peserta = LEMBAGA (didaftarkan Admin Pesantren; anggota hanya perwakilan)
 */
export const REGISTRATION_STEPS = [
  {
    icon: UserPlus,
    title: "Akun Admin Pesantren",
    desc: "Hanya Admin Pesantren yang klaim akun (NIAM). Akun anggota dibuatkan otomatis oleh Admin Pesantren.",
  },
  {
    icon: Ticket,
    title: "Didaftarkan Admin Pesantren",
    desc: "Tidak ada pendaftaran personal. Admin Pesantren mendaftarkan anggota (non-lomba) atau lembaganya (lomba, plus anggota perwakilan bila perlu).",
  },
  {
    icon: CreditCard,
    title: "Bayar Biaya",
    desc: "Bayar per anggota (non-lomba) atau per entry lembaga (lomba) — Midtrans atau transfer manual.",
  },
  {
    icon: FileUp,
    title: "Unggah Karya / Ikuti Acara",
    desc: "Lomba: anggota perwakilan mengunggah karya lembaga. Non-lomba: cukup hadir dengan tiket QR.",
  },
  {
    icon: Award,
    title: "Sertifikat & Hasil",
    desc: "Ikuti kegiatan hingga tuntas, lalu unduh sertifikat digital (lomba: hasil atas nama lembaga).",
  },
];
