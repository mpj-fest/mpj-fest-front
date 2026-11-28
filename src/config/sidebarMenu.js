import {
  LayoutDashboard,
  Trash2,
  CalendarDays,
  Trophy,
  Users,
  UserCog,
  CreditCard,
  Vote,
  Award,
  ClipboardCheck,
  Ticket,
  FileUp,
  CalendarCheck,
  FileText,
  Settings,
  ScanLine,
  Medal,
  Receipt,
  UserRound,
  MessageCircle,
  Building2,
  BarChart3,
  CalendarClock,
  Server,
  History,
  KeyRound,
  Globe2,
  BadgePercent,
  Wallet,
  Crown,
  IdCard,
} from "lucide-react";

export const sidebarMenu = {
  super_admin: [
    {
      title: "Dashboard",
      path: "/super-admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Festival",
      path: "/super-admin/festivals",
      icon: Trophy,
    },
    {
      title: "Timeline Kegiatan",
      path: "/super-admin/timeline",
      icon: CalendarClock,
    },
    {
      title: "Event",
      path: "/super-admin/events",
      icon: CalendarDays,
    },
    {
      title: "Juri",
      path: "/super-admin/judges",
      icon: Users,
    },
    {
      title: "Admin Event",
      path: "/super-admin/admin-events",
      icon: UserCog,
    },
    {
      title: "Admin Pesantren",
      path: "/super-admin/admin-pesantren",
      icon: Building2,
    },
    {
      title: "Akun Peserta",
      path: "/super-admin/akun-peserta",
      icon: UserRound,
    },
    {
      title: "Pembayaran",
      path: "/super-admin/payments",
      icon: Receipt,
      exact: true,
    },
    {
      title: "Pengaturan Pembayaran",
      path: "/super-admin/payments/settings",
      icon: Settings,
    },
    {
      title: "Kontak WhatsApp",
      path: "/super-admin/contacts",
      icon: MessageCircle,
    },
    {
      title: "Daftar Hadir",
      path: "/super-admin/attendance",
      icon: CalendarCheck,
    },
    {
      title: "Peserta Lomba",
      path: "/super-admin/contests",
      icon: Trophy,
    },
    {
      title: "Laporan",
      path: "/super-admin/reports",
      icon: BarChart3,
    },
    {
      title: "Rekap Regional",
      path: "/super-admin/reports/regional",
      icon: Globe2,
    },
    {
      title: "Klaim Dana",
      path: "/super-admin/refund-claims",
      icon: Wallet,
    },
    {
      title: "Aturan Bundling",
      path: "/super-admin/bundle-tiers",
      icon: BadgePercent,
    },
    {
      title: "Potongan Acara",
      path: "/super-admin/activity-discounts",
      icon: Ticket,
    },
    {
      title: "Arsip Juara",
      path: "/super-admin/winners",
      icon: Crown,
    },
    {
      title: "ID Card",
      path: "/super-admin/id-cards",
      icon: CreditCard,
    },
    {
      title: "Desain ID Card",
      path: "/super-admin/id-cards/design",
      icon: IdCard,
    },
    {
      title: "Sesi Acara",
      path: "/super-admin/event-sessions",
      icon: CalendarClock,
    },
    {
      title: "Status Server",
      path: "/super-admin/system",
      icon: Server,
    },
    {
      title: "Permintaan Sandi",
      path: "/super-admin/password-resets",
      icon: KeyRound,
    },
    {
      title: "Jejak Audit",
      path: "/super-admin/audit",
      icon: History,
    },
    {
      title: "Profil",
      path: "/super-admin/profile",
      icon: UserRound,
    },
    {
      title: "Sampah",
      path: "/super-admin/trash",
      icon: Trash2,
    },
  ],

  admin_event: [
    {
      title: "Dashboard",
      path: "/admin-event",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Scan Presensi",
      path: "/admin-event/scan",
      icon: ScanLine,
    },
    {
      title: "Daftar Hadir",
      path: "/admin-event/attendance",
      icon: CalendarCheck,
    },
    {
      title: "Peserta Lomba",
      path: "/admin-event/contests",
      icon: Trophy,
    },
    {
      title: "Laporan",
      path: "/admin-event/reports",
      icon: BarChart3,
    },
    {
      title: "Rekap Regional",
      path: "/admin-event/reports/regional",
      icon: Globe2,
    },
    {
      title: "Klaim Dana",
      path: "/admin-event/refund-claims",
      icon: Wallet,
    },
    {
      title: "Aturan Bundling",
      path: "/admin-event/bundle-tiers",
      icon: BadgePercent,
    },
    {
      title: "Potongan Acara",
      path: "/admin-event/activity-discounts",
      icon: Ticket,
    },
    {
      title: "Sesi Acara",
      path: "/admin-event/event-sessions",
      icon: CalendarClock,
    },
    {
      title: "Pengaturan Event",
      path: "/admin-event/events",
      icon: Settings,
    },
    {
      title: "Submission",
      path: "/admin-event/submissions",
      icon: FileUp,
    },
    {
      title: "Pembayaran",
      path: "/admin-event/payments",
      icon: Receipt,
    },
    {
      title: "Sertifikat",
      path: "/admin-event/certificates",
      icon: Award,
    },
    {
      title: "Profil",
      path: "/admin-event/profile",
      icon: UserRound,
    },
  ],

  juri: [
    {
      title: "Dashboard",
      path: "/judge",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Penilaian",
      path: "/judge/submission",
      icon: ClipboardCheck,
    },
    {
      title: "Profil",
      path: "/judge/profile",
      icon: UserRound,
    },
  ],

  peserta: [
    {
      title: "Dashboard",
      path: "/participant",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Daftar Event",
      path: "/participant/events",
      icon: CalendarDays,
    },
    {
      title: "Event Saya",
      path: "/participant/my-events",
      icon: Ticket,
    },
    {
      title: "Minta Didaftarkan",
      path: "/participant/minta-didaftarkan",
      icon: Users,
      requiresAnggota: true,
    },
    {
      title: "Daftar Bundling",
      path: "/participant/bundling",
      icon: BadgePercent,
      requiresAdminPesantren: true,
    },
    {
      title: "Klaim Dana",
      path: "/participant/klaim-dana",
      icon: Wallet,
    },
    {
      title: "Kehadiran",
      path: "/participant/kehadiran",
      icon: CalendarCheck,
    },
    {
      title: "Kelola Anggota",
      path: "/participant/lembaga",
      icon: Building2,
      requiresAdminPesantren: true,
    },
    {
      title: "Pembayaran",
      path: "/participant/payments",
      icon: CreditCard,
    },
    {
      title: "Sertifikat",
      path: "/participant/certificates",
      icon: Medal,
    },
    {
      title: "Profil",
      path: "/participant/profile",
      icon: UserRound,
    },
  ],
};
