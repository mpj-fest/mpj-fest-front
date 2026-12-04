import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, ChevronsLeft, ChevronsRight } from "lucide-react";

import { useAuthStore } from "@/app/store/authStore";
import {
  sidebarMenu,
  filterMenus,
  flattenMenus,
  isGroupActive,
  isMenuActive,
} from "@/config/sidebarMenu";
import { useMyInstitutions } from "@/features/institution/hooks/useInstitutions";
import { getRoleLabel } from "@/lib/utils";

const STORAGE_KEY = "mpj-sidebar-collapsed";
const GROUPS_KEY = "mpj-sidebar-groups";
const AUTO_COLLAPSE_WIDTH = 1280; // di bawah xl → otomatis ciut

const loadPref = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const savePref = (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, v ? "1" : "0");
  } catch {
    /* abaikan */
  }
};

const loadGroups = () => {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const saveGroups = (v) => {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(v));
  } catch {
    /* abaikan */
  }
};

const rowClass = (active, collapsed) =>
  `group flex items-center rounded-2xl py-3 text-sm font-medium transition-all duration-200 ${
    collapsed ? "justify-center" : "gap-3 px-4"
  } ${
    active
      ? "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white shadow-lg shadow-green-500/25"
      : "text-slate-500 hover:bg-green-50 hover:text-green-800"
  }`;

const iconClass = (active, extra = "") =>
  active ? extra : `shrink-0 text-slate-400 transition group-hover:text-green-600 ${extra}`;

/**
 * Sidebar DESKTOP (hidden di bawah lg).
 * - Bisa di-collapse jadi rail ikon (tombol di tepi kanan).
 * - Menu dikelompokkan; tiap grup bisa dibuka/tutup dan statusnya diingat.
 * - AUTO collapse saat lebar layar < 1280px; preferensi manual disimpan.
 * - Rail ciut menampilkan seluruh menu tunggal (ikon + tooltip).
 * Di HP navigasi digantikan MobileBottomNav.
 */
export default function Sidebar() {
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
    () => filterMenus(sidebarMenu[user?.role] || [], isAdminPesantren),
    [user?.role, isAdminPesantren],
  );

  const flatMenus = useMemo(() => flattenMenus(menus), [menus]);

  const [collapsed, setCollapsed] = useState(
    () => (typeof window !== "undefined" && window.innerWidth < AUTO_COLLAPSE_WIDTH) || loadPref(),
  );

  // Grup terbuka bersifat akordeon: hanya SATU grup terbuka pada satu waktu.
  // Grup yang memuat halaman aktif otomatis menjadi grup terbuka tersebut.
  const [openGroups, setOpenGroups] = useState(loadGroups);

  const activeGroupTitles = useMemo(
    () => menus.filter((m) => m.items && isGroupActive(m, location.pathname)).map((m) => m.title),
    [menus, location.pathname],
  );

  useEffect(() => {
    if (!activeGroupTitles.length) return;

    // Halaman aktif menang: tutup grup lain, buka grup halaman aktif saja.
    const [title] = activeGroupTitles;

    setOpenGroups((prev) => {
      if (prev[title] === true && !prev.__closed) return prev;

      const next = { [title]: true };

      saveGroups(next);

      return next;
    });
  }, [activeGroupTitles]);

  const isGroupOpen = (title) => {
    // __closed = pengguna menutup semua grup; jangan paksa buka grup halaman aktif.
    if (openGroups.__closed) return false;

    return openGroups[title] !== undefined
      ? openGroups[title]
      : activeGroupTitles.includes(title);
  };

  const toggleGroup = (title) => {
    setOpenGroups((prev) => {
      const sedangTerbuka = prev.__closed
        ? false
        : prev[title] !== undefined
          ? prev[title]
          : activeGroupTitles.includes(title);

      // Akordeon: membuka satu grup menutup grup lain; klik grup terbuka = tutup semua.
      const next = sedangTerbuka ? { __closed: true } : { [title]: true };

      saveGroups(next);

      return next;
    });
  };

  // Auto-collapse saat layar menyempit; pulihkan preferensi saat melebar
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < AUTO_COLLAPSE_WIDTH) {
        setCollapsed(true);
      } else {
        setCollapsed(loadPref());
      }
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      if (window.innerWidth >= AUTO_COLLAPSE_WIDTH) savePref(next);
      return next;
    });
  };

  return (
    <aside
      className={`sticky top-0 z-40 hidden h-screen shrink-0 flex-col transition-[width] duration-300 ease-in-out lg:flex ${
        collapsed ? "w-[88px]" : "w-64"
      }`}
      style={{
        background: "linear-gradient(180deg,#ffffff 0%,#f4faf6 100%)",
        borderRight: "1px solid rgba(37,106,74,.08)",
      }}
    >
      {/* BRAND */}
      <div
        className={`flex items-center justify-center overflow-hidden border-b border-green-900/5 transition-all duration-300 ${
          collapsed ? "px-2 py-6" : "px-6 py-7"
        }`}
        style={{
          background:
            "linear-gradient(135deg,#eef7f0 0%,#ffffff 55%,#fbf3dd 100%)",
        }}
      >
        <Link to="/" title="MPJ Fest">
          {collapsed ? (
            /* Logo VERTICAL (color) saat sidebar ciut */
            <img
              src="/mpj-vertical-color.png"
              alt="MPJ Fest"
              className="h-12 w-auto object-contain"
            />
          ) : (
            /* Logo horizontal saat lebar */
            <img
              src="/mpj-horizontal-color.png"
              alt="MPJ Fest"
              className="h-9 w-auto object-contain"
            />
          )}
        </Link>
      </div>

      {/* TOGGLE COLLAPSE */}
      <button
        onClick={toggle}
        title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        className="absolute -right-3.5 top-24 z-30 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition hover:text-green-600"
      >
        {collapsed ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
      </button>

      {/* MENU */}
      <nav
        className={`mt-4 flex-1 space-y-1 overflow-y-auto pb-4 ${
          collapsed ? "px-2.5" : "px-3"
        }`}
      >
        {collapsed
          ? flatMenus.map((menu) => {
              const MenuIcon = menu.icon;
              const active = isMenuActive(menu, location.pathname);

              return (
                <Link
                  key={menu.path}
                  to={menu.path}
                  title={menu.title}
                  aria-current={active ? "page" : undefined}
                  className={rowClass(active, true)}
                >
                  <MenuIcon size={18} strokeWidth={active ? 2.5 : 2} className={iconClass(active)} />
                </Link>
              );
            })
          : menus.map((menu) => {
              // ── Menu tunggal ──
              if (!menu.items) {
                const MenuIcon = menu.icon;
                const active = isMenuActive(menu, location.pathname);

                return (
                  <Link
                    key={menu.path}
                    to={menu.path}
                    aria-current={active ? "page" : undefined}
                    className={rowClass(active, false)}
                  >
                    <MenuIcon size={18} strokeWidth={active ? 2.5 : 2} className={iconClass(active)} />
                    <span className="truncate">{menu.title}</span>
                  </Link>
                );
              }

              // ── Grup ──
              const GroupIcon = menu.icon;
              const groupActive = isGroupActive(menu, location.pathname);
              const open = isGroupOpen(menu.title);

              return (
                <div key={menu.title} className="pt-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(menu.title)}
                    aria-expanded={open}
                    className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                      groupActive && !open
                        ? "text-green-800"
                        : "text-slate-500 hover:bg-green-50 hover:text-green-800"
                    }`}
                  >
                    {GroupIcon && (
                      <GroupIcon
                        size={18}
                        strokeWidth={groupActive ? 2.5 : 2}
                        className={groupActive ? "shrink-0 text-green-700" : "shrink-0 text-slate-400"}
                      />
                    )}
                    <span className="flex-1 truncate text-left">{menu.title}</span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {open && (
                    <div className="mt-1 space-y-1 border-l border-green-900/10 pl-3">
                      {menu.items.map((item) => {
                        const ItemIcon = item.icon;
                        const active = isMenuActive(item, location.pathname);

                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            aria-current={active ? "page" : undefined}
                            className={`group flex items-center gap-3 rounded-xl py-2.5 pl-3 pr-3 text-[13px] font-medium transition ${
                              active
                                ? "bg-green-100/80 text-green-900"
                                : "text-slate-500 hover:bg-green-50 hover:text-green-800"
                            }`}
                          >
                            <ItemIcon
                              size={16}
                              strokeWidth={active ? 2.5 : 2}
                              className={active ? "shrink-0 text-green-700" : iconClass(active, "")}
                            />
                            <span className="truncate">{item.title}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
      </nav>

      {/* USER */}
      <div
        className="border-t p-4"
        style={{ borderColor: "rgba(37,106,74,.08)" }}
      >
        <div
          title={collapsed ? user?.nama : undefined}
          className={`flex items-center rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50/60 p-3 ring-1 ring-green-900/5 ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] font-bold text-white shadow-md shadow-green-500/30">
            {user?.nama?.charAt(0)?.toUpperCase()}
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="line-clamp-2 break-words text-sm font-semibold leading-snug text-slate-800">
                {user?.nama}
              </p>

              <span className="mt-1 inline-block rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-green-700 ring-1 ring-green-600/15">
                {getRoleLabel(user)}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
