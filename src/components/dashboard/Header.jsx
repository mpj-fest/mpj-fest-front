import { useLocation, Link } from "react-router-dom";
import { Globe } from "lucide-react";

import { useAuthStore } from "@/app/store/authStore";
import { sidebarMenu, flattenMenus } from "@/config/sidebarMenu";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import NotifikasiBell from "@/features/notifications/components/NotifikasiBell";
import { BantuanWhatsApp } from "./FloatingContact";
import UserDropdown from "./UserDropdown";

const roleSubtitles = {
  super_admin: "Panel Admin Pusat",
  admin_event: "Panel Admin Event",
  peserta: "Portal Peserta",
  juri: "Panel Juri",
};

export default function Header() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const menus = flattenMenus(sidebarMenu[user?.role] || []);

  // Capability Admin Pesantren (peserta yang ditandai pengurus pesantren di MPJApps)
  const { data: institutionData } = useMyInstitutions({
    enabled: user?.role === "peserta",
  });

  const isAdminLembaga =
    user?.role === "peserta" && (institutionData?.data || []).length > 0;

  const subtitle =
    isAdminLembaga
      ? "Portal Peserta · Admin Pesantren"
      : roleSubtitles[user?.role] || "MPJ Fest Admin Panel";

  // Judul dinamis mengikuti menu aktif (paling spesifik = prefix terpanjang)
  const activeMenu = menus
    .filter((menu) =>
      menu.exact
        ? location.pathname === menu.path
        : location.pathname.startsWith(menu.path)
    )
    .sort((a, b) => b.path.length - a.path.length)[0];

  return (
    <header
      className="sticky top-2 z-30 mx-2 mt-2 h-16 rounded-2xl border bg-white/70 backdrop-blur-xl sm:mx-4"
      style={{
        borderColor: "rgba(37,106,74,.08)",
        boxShadow: "0 4px 20px rgba(15,23,42,.04)",
      }}
    >
      <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left - Judul dinamis */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] shadow-sm shadow-green-500/40" />

          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-slate-800">
              {activeMenu?.title || "MPJ Fest"}
            </p>

            <p className="truncate text-[11px] text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right - Aksi & User */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {/* Lonceng notifikasi (pendaftaran baru, konfirmasi, lunas) */}
          <NotifikasiBell />

          <div className="lg:hidden">
            <BantuanWhatsApp />
          </div>

          {/* Tombol ke halaman depan (landing page publik) */}
          <Link
            to="/"
            className="hidden h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-3 text-xs font-semibold text-slate-600 transition hover:border-green-300 hover:text-green-700 lg:inline-flex"
          >
            <Globe size={15} />
            <span>Halaman Depan</span>
          </Link>

          <div
            className="hidden h-6 w-px sm:block"
            style={{ backgroundColor: "rgba(37,106,74,.15)" }}
          />

          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
