import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { publicMenu } from "@/config/publicMenu";

const action = "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-[14px] px-3 text-sm font-semibold transition-colors";
const daftar = `${action} bg-[#2a7d4b] text-white shadow-sm shadow-green-900/15 hover:bg-[#256a4a]`;
const masuk = `${action} border border-green-900/15 bg-white/75 text-[#143927] hover:bg-white`;
const desktopLink = ({ isActive }) => `flex min-h-11 items-center whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold transition-colors ${isActive ? "bg-[#eaf6f0] text-[#256a4a]" : "text-slate-700 hover:bg-white/75 hover:text-[#256a4a]"}`;
const mobileLink = ({ isActive }) => `flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-colors ${isActive ? "bg-[#eaf6f0] text-[#256a4a]" : "text-slate-700 hover:bg-white"}`;

function MenuLinks({ mobile = false, onSelect }) {
  return publicMenu.map(({ to, label }) => (
    <NavLink key={to} to={to} end={to === "/"} onClick={onSelect} className={mobile ? mobileLink : desktopLink}>
      {label}
    </NavLink>
  ));
}

export default function Navbar() {
  const [openedAt, setOpenedAt] = useState(null);
  const { key } = useLocation();
  const open = openedAt === key;
  const toggleRef = useRef(null);
  const close = () => setOpenedAt(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event) => { if (event.matches) setOpenedAt(null); };
    wide.addEventListener("change", closeOnDesktop);
    return () => wide.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-3 z-50 mx-auto my-3 w-[calc(100%_-_2rem)] max-w-7xl sm:top-4 sm:my-4 sm:w-[calc(100%_-_3rem)]" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        close();
        toggleRef.current?.focus();
      }
    }}>
      <a href="#konten-utama" onClick={close} className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:rounded-xl focus:bg-white focus:p-3">Lewati ke konten</a>
      <div className="flex min-h-16 items-center justify-between gap-2 rounded-[24px] border border-white/85 bg-white/90 px-3 shadow-[0_12px_38px_rgba(20,57,39,.14)] ring-1 ring-green-900/10 backdrop-blur-xl sm:px-5 lg:min-h-[72px] lg:rounded-[28px]">
        <Link to="/" onClick={close} aria-label="MPJ Fest – Beranda" className="flex min-h-11 min-w-0 items-center">
          <img src="/mpj-horizontal-color.png" alt="MPJ Fest" className="h-auto max-h-10 w-full max-w-[122px] object-contain sm:max-w-[138px]" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden shrink-0 items-center gap-0.5 lg:flex xl:gap-1">
          <MenuLinks />
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
          <Link to="/login" onClick={close} className={masuk}>Masuk</Link>
          <div className="hidden items-center gap-1.5 lg:flex xl:gap-2">
            <Link to="/register" className={daftar}>Daftar</Link>
            <Link to="/klaim-akun" className={masuk}>Klaim Akun</Link>
          </div>
          <button ref={toggleRef} type="button" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="menu-publik" onClick={() => setOpenedAt(open ? null : key)} className="grid size-11 place-items-center rounded-[14px] border border-green-900/15 bg-[#eaf6f0] text-[#256a4a] lg:hidden">
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <nav id="menu-publik" aria-label="Navigasi ponsel" hidden={!open} className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain rounded-[24px] border border-green-900/10 bg-[#fbfdfb] p-2 shadow-[0_12px_38px_rgba(20,57,39,.18)] lg:hidden">
        <MenuLinks mobile onSelect={close} />
        <div className="mt-1 flex flex-wrap gap-2 border-t border-green-900/10 p-2 pb-0">
          <Link to="/register" onClick={close} className={daftar}>Daftar Akun</Link>
          <Link to="/klaim-akun" onClick={close} className={masuk}>Klaim Akun</Link>
        </div>
      </nav>
    </header>
  );
}
