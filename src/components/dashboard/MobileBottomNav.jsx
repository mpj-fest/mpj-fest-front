import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LayoutGrid, X } from "lucide-react";

import { useAuthStore } from "@/app/store/authStore";
import {
  sidebarMenu,
  filterMenus,
  flattenMenus,
  isGroupActive,
  isMenuActive,
} from "@/config/sidebarMenu";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";

/**
 * Bottom navigation khusus tampilan HP (hidden di lg+).
 * - Maks 4 menu utama + tombol "Lainnya" bila menu > 4.
 * - "Lainnya" membuka bottom-sheet berisi menu LENGKAP yang sudah dikelompokkan;
 *   tiap kelompok bisa dilipat supaya daftar tidak memanjang.
 * - Aman untuk area home-indicator iPhone (safe-area-inset-bottom).
 */
export default function MobileBottomNav() {
  const sheetRef = useRef(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Akordeon: satu judul grup terbuka (null = semua tertutup).
  const [openGroup, setOpenGroup] = useState(null);
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  // Fase G: menu khusus Admin Pesantren hanya tampil bila capability aktif
  const { data: institutionData } = useMyInstitutions({
    enabled: user?.role === "peserta",
  });

  const isAdminPesantren =
    user?.role === "peserta" &&
    (institutionData?.data || []).some((item) => item.is_admin_lembaga);

  const menus = useMemo(
    () =>
      filterMenus(
        sidebarMenu[user?.role] || [],
        isAdminPesantren,
        Boolean(user?.is_panitia) ||
          user?.role === "admin_event" ||
          user?.role === "super_admin",
      ),
    [user?.role, isAdminPesantren, user?.is_panitia],
  );

  const flatMenus = useMemo(() => flattenMenus(menus), [menus]);

  const MAX_MAIN = 4;
  const showMore = flatMenus.length > MAX_MAIN;
  const mainMenus = showMore ? flatMenus.slice(0, MAX_MAIN) : flatMenus;

  const moreActive = showMore
    ? flatMenus.slice(MAX_MAIN).some((menu) => isMenuActive(menu, location.pathname))
    : false;

  const activeGroup = menus.find((m) => m.items && isGroupActive(m, location.pathname));

  const isGroupOpen = (menu) => openGroup === menu.title;

  const toggleGroup = (title) =>
    setOpenGroup((prev) => (prev === title ? null : title));

  const tutupSheet = () => sheetRef.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const tutupDiDesktop = (e) => { if (e.matches) sheetRef.current?.close(); };
    desktop.addEventListener("change", tutupDiDesktop);
    return () => desktop.removeEventListener("change", tutupDiDesktop);
  }, []);

  // Saat bottom-sheet dibuka, grup halaman aktif langsung terbuka (hanya satu).
  const bukaSheet = () => {
    setOpenGroup(activeGroup?.title ?? null);
    sheetRef.current?.showModal();
    setSheetOpen(true);
  };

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
            const active = isMenuActive(menu, location.pathname);

            return (
              <Link
                key={menu.path}
                to={menu.path}
                aria-current={active ? "page" : undefined}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl py-1 transition active:scale-95"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200 ${
                    active ? "bg-green-100 text-green-700" : "text-slate-500"
                  }`}
                >
                  <MenuIcon size={19} strokeWidth={active ? 2.5 : 2} />
                </span>

                <span
                  className={`px-0.5 text-center text-[11px] font-semibold leading-tight ${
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
              onClick={bukaSheet}
              aria-label="Menu lainnya"
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl py-1 transition active:scale-95"
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200 ${
                  moreActive ? "bg-green-100 text-green-700" : "text-slate-500"
                }`}
              >
                <LayoutGrid size={19} strokeWidth={moreActive ? 2.5 : 2} />
              </span>

              <span
                className={`text-[11px] font-semibold leading-tight ${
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
      <dialog
        ref={sheetRef}
        aria-labelledby="mobile-menu-title"
        onClose={() => setSheetOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) tutupSheet(); }}
        className="mobile-menu-sheet animate-sheet-up fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-none rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop:bg-slate-900/45 open:flex open:flex-col lg:hidden"
      >
          <div className="flex min-h-0 flex-col">
            <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-slate-200" />

            <div className="flex items-center justify-between px-6 pb-3 pt-4">
              <h3 id="mobile-menu-title" className="text-base font-bold text-slate-800">Menu Lengkap</h3>

              <button
                type="button"
                onClick={tutupSheet}
                aria-label="Tutup menu"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 space-y-1 overflow-y-auto overscroll-contain px-4 pb-4">
              {menus.map((menu) => {
                // ── Menu tunggal ──
                if (!menu.items) {
                  const MenuIcon = menu.icon;
                  const active = isMenuActive(menu, location.pathname);

                  return (
                    <Link
                      key={menu.path}
                      to={menu.path}
                      onClick={tutupSheet}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-green-50 text-green-800"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          active ? "bg-white text-green-600 shadow-sm" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <MenuIcon size={18} strokeWidth={active ? 2.5 : 2} />
                      </span>
                      <span className="flex-1 truncate">{menu.title}</span>
                    </Link>
                  );
                }

                // ── Grup ──
                const GroupIcon = menu.icon;
                const groupActive = isGroupActive(menu, location.pathname);
                const open = isGroupOpen(menu);

                return (
                  <div key={menu.title} className="rounded-2xl border border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleGroup(menu.title)}
                      aria-expanded={open}
                      className="flex w-full items-center gap-3 px-3 py-3 text-sm font-semibold text-slate-700"
                    >
                      {GroupIcon && (
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            groupActive ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <GroupIcon size={18} strokeWidth={groupActive ? 2.5 : 2} />
                        </span>
                      )}
                      <span className="flex-1 text-left">{menu.title}</span>
                      <ChevronDown
                        size={16}
                        className={`text-slate-400 transition-transform duration-200 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {open && (
                      <div className="grid grid-cols-2 gap-2 px-2 pb-3 sm:grid-cols-3">
                        {menu.items.map((item) => {
                          const MenuIcon = item.icon;
                          const active = isMenuActive(item, location.pathname);

                          return (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={tutupSheet}
                              className={`flex flex-col items-center gap-2 rounded-2xl border p-2.5 text-center transition active:scale-95 ${
                                active
                                  ? "border-green-200 bg-green-50 text-green-700"
                                  : "border-transparent text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              <span
                                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                  active ? "bg-white text-green-600 shadow-sm" : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <MenuIcon size={19} strokeWidth={active ? 2.5 : 2} />
                              </span>
                              <span className="wrap-anywhere text-xs font-medium leading-tight">
                                {item.title}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
      </dialog>
    </>
  );
}
