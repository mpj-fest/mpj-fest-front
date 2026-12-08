import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { publicMenu } from "@/config/publicMenu";

const linkClass = ({ isActive }) => `flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${isActive ? "bg-green-50 text-green-800" : "text-slate-700 hover:bg-slate-50 hover:text-green-800"}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-green-900/10 bg-white/95 backdrop-blur" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        close();
        toggleRef.current?.focus();
      }
    }}>
      <a href="#konten-utama" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">Lewati ke konten</a>
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:min-h-[72px]">
        <Link to="/" onClick={close} aria-label="MPJ Fest – Beranda" className="flex min-h-11 min-w-0 items-center">
          <img src="/mpj-horizontal-color.png" alt="MPJ Fest" className="h-auto max-h-9 w-full max-w-[128px] object-contain sm:max-w-[148px]" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center xl:flex">
          {publicMenu.map(({ to, label }) => <NavLink key={to} to={to} end={to === "/"} className={linkClass}>{label}</NavLink>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/login" onClick={close} className="inline-flex min-h-11 items-center rounded-lg border border-green-800/20 px-3 text-sm font-bold text-green-800 hover:bg-green-50">Masuk</Link>
          <Link to="/register" className="hidden min-h-11 items-center rounded-lg bg-[#2a7d4b] px-4 text-sm font-bold text-white hover:bg-[#256a4a] xl:inline-flex">Daftar</Link>
          <button ref={toggleRef} type="button" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="menu-publik" onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-lg border border-green-800/20 text-green-800 xl:hidden">
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <nav id="menu-publik" aria-label="Navigasi ponsel" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 py-2 xl:hidden">
        {publicMenu.map(({ to, label }) => <NavLink key={to} to={to} end={to === "/"} onClick={close} className={linkClass}>{label}</NavLink>)}
        <div className="mt-2 flex flex-wrap gap-2 border-t border-slate-100 py-2">
          <NavLink to="/register" onClick={close} className={linkClass}>Daftar akun</NavLink>
          <NavLink to="/klaim-akun" onClick={close} className={linkClass}>Klaim akun pesantren</NavLink>
        </div>
      </nav>
    </header>
  );
}
