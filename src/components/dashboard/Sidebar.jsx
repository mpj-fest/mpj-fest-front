import { Link, useLocation } from "react-router-dom";

import { useAuthStore } from "@/app/store/authStore";
import { sidebarMenu } from "@/config/sidebarMenu";

/**
 * Sidebar DESKTOP (hidden di bawah lg).
 * Di HP navigasi digantikan MobileBottomNav.
 */
export default function Sidebar() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const menus = sidebarMenu[user?.role] || [];

  const roleLabels = {
    super_admin: "Super Admin",
    admin_event: "Admin Event",
    peserta: "Peserta",
    juri: "Juri",
  };

  const isMenuActive = (menu) =>
    menu.exact
      ? location.pathname === menu.path
      : location.pathname === menu.path ||
        location.pathname.startsWith(`${menu.path}/`);

  return (
    <aside
      className="sticky top-0 z-40 hidden h-screen w-64 shrink-0 flex-col lg:flex"
      style={{
        background:
          "linear-gradient(180deg,#ffffff 0%,#f4faf6 100%)",
        borderRight: "1px solid rgba(6,70,34,.08)",
      }}
    >
      {/* BRAND */}
      <div
        className="flex items-center justify-center border-b border-green-900/5 px-6 py-7"
        style={{
          background:
            "linear-gradient(135deg,#f0fdf4 0%,#ffffff 55%,#fefce8 100%)",
        }}
      >
        <Link to="/">
          <img
            src="/mpj-horizontal-color.png"
            alt="MPJ Fest"
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>

      {/* MENU */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {menus.map((menu) => {
          const MenuIcon = menu.icon;
          const active = isMenuActive(menu);

          return (
            <Link
              key={menu.path}
              to={menu.path}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/25"
                  : "text-slate-500 hover:bg-green-50 hover:text-green-800"
              }`}
            >
              <MenuIcon
                size={18}
                strokeWidth={active ? 2.5 : 2}
                className={
                  active
                    ? ""
                    : "text-slate-400 transition group-hover:text-green-600"
                }
              />

              <span className="truncate">{menu.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* USER */}
      <div
        className="border-t p-4"
        style={{ borderColor: "rgba(6,70,34,.08)" }}
      >
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50/60 p-3 ring-1 ring-green-900/5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 font-bold text-white shadow-md shadow-green-500/30">
            {user?.nama?.charAt(0)?.toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="line-clamp-2 break-words text-[13px] font-semibold leading-snug text-slate-800">
              {user?.nama}
            </p>

            {/* Asal pondok tampil sbg teks wrap (tanpa badge); fallback badge role */}
            {user?.pesantren ? (
              <p className="mt-1 line-clamp-2 break-words text-[10px] font-medium leading-relaxed text-slate-500">
                {user.pesantren}
                {user.pesantren_region ? ` · ${user.pesantren_region}` : ""}
              </p>
            ) : (
              <span className="mt-1 inline-block rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-green-700 ring-1 ring-green-600/15">
                {roleLabels[user?.role] || "-"}
              </span>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
