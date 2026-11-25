import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, X } from "lucide-react";

import { useAuthStore } from "@/app/store/authStore";
import { sidebarMenu } from "@/config/sidebarMenu";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";

/**
 * Bottom navigation khusus tampilan HP (hidden di lg+).
 * - Maks 4 menu utama + tombol "Lainnya" bila menu > 4.
 * - "Lainnya" membuka bottom-sheet berisi menu lengkap.
 * - Aman untuk area home-indicator iPhone (safe-area-inset-bottom).
 */
export default function MobileBottomNav() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  // Fase G: menu khusus Admin Pesantren hanya tampil bila capability aktif
  const { data: institutionData } = useMyInstitutions({
    enabled: user?.role === "peserta",
  });

  const isAdminPesantren =
    user?.role === "peserta" &&
    (institutionData?.data || []).some((item) => item.is_admin_lembaga);

  const menus = (sidebarMenu[user?.role] || []).filter(
    (menu) =>
      (!menu.requiresAdminPesantren || isAdminPesantren) &&
      (!menu.requiresAnggota || !isAdminPesantren),
  );

  const MAX_MAIN = 4;
  const showMore = menus.length > MAX_MAIN;
  const mainMenus = showMore ? menus.slice(0, MAX_MAIN) : menus;
  const extraMenus = showMore ? menus.slice(MAX_MAIN) : [];

  const isMenuActive = (menu) =>
    menu.exact
      ? location.pathname === menu.path
      : location.pathname === menu.path ||
        location.pathname.startsWith(`${menu.path}/`);

  const moreActive = extraMenus.some(isMenuActive);

  return (
    <>
      {/* ───── BOTTOM BAR ───── */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/85 backdrop-blur-2xl lg:hidden"
        style={{
          borderColor: "rgba(37,106,74,.10)",
          paddingBottom: "env(safe-area-inset-bottom)",
          boxShadow: "0 -6px 24px rgba(15,23,42,.06)",
        }}
      >
        <div className="flex items-stretch justify-around px-1.5 pb-1 pt-2">
          {mainMenus.map((menu) => {
            const MenuIcon = menu.icon;
            const active = isMenuActive(menu);

            return (
              <Link
                key={menu.path}
                to={menu.path}
                aria-current={active ? "page" : undefined}
                className="flex flex-1 flex-col items-center gap-1 rounded-2xl py-1 transition active:scale-95"
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
                    active ? "bg-green-100 text-green-700" : "text-slate-400"
                  }`}
                >
                  <MenuIcon size={19} strokeWidth={active ? 2.5 : 2} />
                </span>

                <span
                  className={`max-w-full truncate px-1 text-[9.5px] font-semibold leading-none ${
                    active ? "text-green-700" : "text-slate-500"
                  }`}
                >
                  {menu.title}
                </span>
              </Link>
            );
          })}

          {showMore && (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Menu lainnya"
              className="flex flex-1 flex-col items-center gap-1 rounded-2xl py-1 transition active:scale-95"
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
                  moreActive ? "bg-green-100 text-green-700" : "text-slate-400"
                }`}
              >
                <LayoutGrid size={19} strokeWidth={moreActive ? 2.5 : 2} />
              </span>

              <span
                className={`text-[9.5px] font-semibold leading-none ${
                  moreActive ? "text-green-700" : "text-slate-500"
                }`}
              >
                Lainnya
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* ───── SHEET "LAINNYA" ───── */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu lainnya"
        >
          {/* Backdrop */}
          <div
            className="animate-fade-in absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={() => setSheetOpen(false)}
          />

          {/* Panel */}
          <div
            className="animate-sheet-up absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white shadow-2xl"
            style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
          >
            <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-slate-200" />

            <div className="flex items-center justify-between px-6 pb-3 pt-4">
              <h3 className="text-base font-bold text-slate-800">
                Menu Lengkap
              </h3>

              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Tutup menu"
                className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid max-h-[58vh] grid-cols-3 gap-2 overflow-y-auto px-4 pb-3">
              {menus.map((menu) => {
                const MenuIcon = menu.icon;
                const active = isMenuActive(menu);

                return (
                  <Link
                    key={menu.path}
                    to={menu.path}
                    onClick={() => setSheetOpen(false)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition active:scale-95 ${
                      active
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-transparent text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                        active
                          ? "bg-white text-green-600 shadow-sm"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <MenuIcon size={21} strokeWidth={active ? 2.5 : 2} />
                    </span>

                    <span className="text-[11px] font-medium leading-tight">
                      {menu.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
