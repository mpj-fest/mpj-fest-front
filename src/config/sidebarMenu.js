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
  Bus,
  Database,
  Truck,
  MessageSquareText,
} from "lucide-react";

/**
 * Struktur menu sidebar.
 *
 * Dua bentuk entri:
 *  - Menu tunggal : { title, path, icon, exact?, requiresAnggota?, requiresAdminPesantren? }
 *  - Grup         : { title, icon, items: [ menu tunggal, ... ] }  (tanpa `path`)
 *
 * Grup dirender sebagai bagian yang bisa dibuka/tutup di sidebar desktop dan di
 * lembar "Lainnya" pada HP. `flattenMenus()` dipakai untuk navigasi bawah HP dan
 * untuk mode rail (sidebar ciut) yang hanya menampilkan ikon.
 */
export const sidebarMenu = {
  super_admin: [
    {
      title: "Dashboard",
      path: "/super-admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Kegiatan",
      icon: CalendarDays,
      items: [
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
          title: "Sesi Acara",
          path: "/super-admin/event-sessions",
          icon: CalendarClock,
        },
      ],
    },
    {
      title: "Peserta & Lomba",
      icon: Users,
      items: [
        {
          title: "Peserta Lomba",
          path: "/super-admin/contests",
          icon: Trophy,
        },
        {
          title: "Peserta Non-Lomba",
          path: "/super-admin/peserta-nonlomba",
          icon: Bus,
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
          title: "Daftar Hadir",
          path: "/super-admin/attendance",
          icon: CalendarCheck,
        },
      ],
    },
    {
      title: "Keuangan",
      icon: Wallet,
      items: [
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
      ],
    },
    {
      title: "Laporan",
      icon: BarChart3,
      items: [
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
          title: "Arsip Juara",
          path: "/super-admin/winners",
          icon: Crown,
        },
      ],
    },
    {
      title: "Master Data",
      path: "/super-admin/master-data",
      icon: Database,
    },
    {
      title: "Angkut Barang",
      path: "/super-admin/logistics",
      icon: Truck,
    },
    {
      title: "Tiket Offline",
      path: "/super-admin/offline-tickets",
      icon: Ticket,
    },
    {
      title: "Cetak & Kartu",
      icon: IdCard,
      items: [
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
      ],
    },
    {
      title: "Komunikasi",
      icon: MessageCircle,
      items: [
        {
          title: "Kontak WhatsApp",
          path: "/super-admin/contacts",
          icon: MessageCircle,
        },
        {
          title: "Kritik & Saran",
          path: "/super-admin/kritik-saran",
          icon: MessageSquareText,
        },
      ],
    },
    {
      title: "Sistem",
      icon: Server,
      items: [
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
          title: "Sampah",
          path: "/super-admin/trash",
          icon: Trash2,
        },
      ],
    },
    {
      title: "Profil",
      path: "/super-admin/profile",
      icon: UserRound,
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
      title: "Kegiatan",
      icon: CalendarDays,
      items: [
        {
          title: "Pengaturan Event",
          path: "/admin-event/events",
          icon: Settings,
        },
        {
          title: "Sesi Acara",
          path: "/admin-event/event-sessions",
          icon: CalendarClock,
        },
        {
          title: "Karya",
          path: "/admin-event/submissions",
          icon: FileUp,
        },
        {
          title: "Rekap Evaluasi Halaqah",
          path: "/admin-event/rekap-evaluasi",
          icon: BarChart3,
        },
      ],
    },
    {
      title: "Peserta",
      icon: Users,
      items: [
        {
          title: "Peserta Lomba",
          path: "/admin-event/contests",
          icon: Trophy,
        },
        {
          title: "Peserta Non-Lomba",
          path: "/admin-event/peserta-nonlomba",
          icon: Bus,
        },
        {
          title: "Daftar Hadir",
          path: "/admin-event/attendance",
          icon: CalendarCheck,
        },
        {
          title: "Scan Presensi",
          path: "/admin-event/scan",
          icon: ScanLine,
        },
      ],
    },
    {
      title: "Keuangan",
      icon: Wallet,
      items: [
        {
          title: "Pembayaran",
          path: "/admin-event/payments",
          icon: Receipt,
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
      ],
    },
    {
      title: "Angkut Barang",
      path: "/admin-event/logistics",
      icon: Truck,
    },
    {
      title: "Laporan",
      icon: BarChart3,
      items: [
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
      ],
    },
    {
      title: "Dokumen",
      icon: Award,
      items: [
        {
          title: "Sertifikat",
          path: "/admin-event/certificates",
          icon: Award,
        },
      ],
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
      title: "Kegiatan",
      icon: CalendarDays,
      items: [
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
          title: "Kehadiran",
          path: "/participant/kehadiran",
          icon: CalendarCheck,
        },
        {
          title: "Jadwal Transportasi",
          path: "/participant/transport",
          icon: Bus,
        },
        {
          title: "Scan Tiket",
          path: "/participant/scan-tiket",
          icon: ScanLine,
        },
        {
          title: "Angkut Barang",
          path: "/participant/logistics",
          icon: Truck,
          requiresPanitia: true,
        },
        {
          title: "Rekap Evaluasi Halaqah",
          path: "/participant/rekap-evaluasi",
          icon: BarChart3,
          requiresPanitia: true,
        },
      ],
    },
    {
      title: "Pendaftaran",
      icon: Users,
      items: [
        {
          title: "Daftar Bundling",
          path: "/participant/bundling",
          icon: BadgePercent,
          requiresAdminPesantren: true,
        },
        {
          title: "Kelola Anggota",
          path: "/participant/lembaga",
          icon: Building2,
          requiresAdminPesantren: true,
        },
      ],
    },
    {
      title: "Keuangan",
      icon: Wallet,
      items: [
        {
          title: "Pembayaran",
          path: "/participant/payments",
          icon: CreditCard,
        },
        {
          title: "Klaim Dana",
          path: "/participant/klaim-dana",
          icon: Wallet,
        },
      ],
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

/** Semua menu tunggal (grup dibuka) — untuk rail ciut & navigasi bawah HP. */
export function flattenMenus(menus = []) {
  return menus.flatMap((menu) => (Array.isArray(menu.items) ? menu.items : [menu]));
}

/** Saring menu sesuai hak pengguna (admin pesantren / anggota MPJ / panitia event). */
export function filterMenus(menus = [], isAdminPesantren = false, isPanitia = false) {
  const lolos = (menu) =>
    (!menu.requiresAdminPesantren || isAdminPesantren) &&
    (!menu.requiresAnggota || !isAdminPesantren) &&
    (!menu.requiresPanitia || isPanitia);

  return menus
    .map((menu) =>
      Array.isArray(menu.items) ? { ...menu, items: menu.items.filter(lolos) } : menu,
    )
    .filter((menu) => (Array.isArray(menu.items) ? menu.items.length > 0 : lolos(menu)));
}

/** Apakah menu tunggal sedang aktif untuk path saat ini. */
export function isMenuActive(menu, pathname) {
  if (menu.exact) return pathname === menu.path;
  return pathname === menu.path || pathname.startsWith(`${menu.path}/`);
}

/** Apakah grup punya anak yang aktif. */
export function isGroupActive(group, pathname) {
  return (group.items || []).some((item) => isMenuActive(item, pathname));
}
