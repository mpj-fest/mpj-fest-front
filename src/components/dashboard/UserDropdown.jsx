import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuthStore } from "@/app/store/authStore";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { Building2, Globe, LogOut, UserRound } from "lucide-react";
import { getRoleLabel } from "@/lib/utils";

export default function UserDropdown() {
  const [open, setOpen] = useState(false);
  const kotak = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const diLuar = (e) => {
      if (!kotak.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", diLuar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", diLuar);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const user = useAuthStore((state) => state.user);
  const logoutStore = useAuthStore((state) => state.logout);

  const logoutMutation = useLogout();

  const basePath = {
    super_admin: "/super-admin",
    admin_event: "/admin-event",
    peserta: "/participant",
    juri: "/judge",
  }[user?.role] || "/";

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      logoutStore();
      navigate("/login");
    }
  };

  const handleProfile = () => {
    setOpen(false);
    navigate(`${basePath}/profile`);
  };

  return (
    <div className="relative" ref={kotak}>
      {/* Trigger */}
      <button
        type="button"
        aria-label="Menu akun"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 bg-white/70 px-2 py-2 transition hover:bg-white"
        style={{ borderRadius: "10px" }}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
          {user?.nama?.charAt(0)?.toUpperCase()}
        </div>

        <div className="hidden min-w-0 max-w-36 text-left leading-tight sm:block xl:max-w-52">
          <p className="truncate text-sm font-medium text-slate-900">{user?.nama}</p>
          <p className="truncate text-[11px] text-slate-500">
            {getRoleLabel(user)}
            {user?.pesantren ? ` • ${user.pesantren}` : ""}
          </p>
        </div>

        <span className="text-xs text-slate-500">▾</span>
      </button>

      {/* Dropdown */}
      <div
        hidden={!open}
        className={`absolute right-0 z-20 mt-0.5 max-h-[calc(100dvh-5rem)] w-64 max-w-[calc(100vw-2.5rem)] overflow-y-auto border bg-white shadow-lg transition-all duration-200 origin-top-right ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
        }`}
        style={{
          borderColor: "rgba(37,106,74,.10)",
          borderTopLeftRadius: "0px",
          borderTopRightRadius: "0px",
          borderBottomLeftRadius: "12px",
          borderBottomRightRadius: "12px",
        }}
      >
        {/* header section */}
        <div className="px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2a7d4b] to-[#2a7d4bcc] font-bold text-white">
              {user?.nama?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.nama}
              </p>
              <p className="truncate text-xs text-slate-500">
                {getRoleLabel(user)}
              </p>
            </div>
          </div>

          {user?.pesantren && (
            <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs text-emerald-700 ring-1 ring-emerald-600/10">
              <Building2 size={13} className="mt-0.5 shrink-0" />
              <span className="min-w-0 wrap-anywhere">
                {user.pesantren}
                {user.pesantren_region ? ` · ${user.pesantren_region}` : ""}
              </span>
            </p>
          )}
        </div>

        <div
          className="h-px w-full"
          style={{ backgroundColor: "rgba(15,23,42,.06)" }}
        />

        {/* menu */}
        <div className="p-1.5">
          <button
            onClick={handleProfile}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-emerald-50"
          >
            <UserRound size={16} className="text-emerald-600" />
            Kelola Profil
          </button>

          <Link
            to="/"
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-emerald-50 lg:hidden"
          >
            <Globe size={16} className="text-emerald-600" />
            Halaman Depan
          </Link>

          <button
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
