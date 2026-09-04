import { UserPlus, Ticket, CreditCard, FileUp, Award } from "lucide-react";

/**
 * Definisi 5 langkah alur pendaftaran event MPJ Fest.
 * Dipakai bersama: landing page (informatif) & dashboard peserta (completion).
 */
export const REGISTRATION_STEPS = [
  {
    icon: UserPlus,
    title: "Buat Akun",
    desc: "Daftar akun baru atau klaim akun sebagai peserta MPJ.",
  },
  {
    icon: Ticket,
    title: "Daftar ke Event",
    desc: "Pilih event favoritmu dan lengkapi data pendaftaran.",
  },
  {
    icon: CreditCard,
    title: "Bayar HTM",
    desc: "Selesaikan pembayaran lewat Midtrans — transfer, VA, atau e-wallet.",
  },
  {
    icon: FileUp,
    title: "Unggah Karya",
    desc: "Untuk event lomba, kirim karya terbaikmu sebelum tenggat.",
  },
  {
    icon: Award,
    title: "Terima Sertifikat",
    desc: "Ikuti acara hingga tuntas dan unduh sertifikat digitalmu.",
  },
];
