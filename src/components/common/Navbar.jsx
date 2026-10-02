import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import SectionLink from "./SectionLink";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Festival/Event/Alur adalah section di halaman beranda ("/") —
  // pakai SectionLink agar tetap jalan walau diklik dari /login dkk.
  const menus = [
    { label: "Festival", section: "festival" },
    { label: "Event", section: "event" },
    { label: "Jalur Peserta", section: "jalur" },
    { label: "Alur", section: "alur" },
  ];

  const sectionItemClass = `
    relative
    text-[15px]
    font-medium
    text-slate-700
    transition-all
    duration-300
    hover:text-slate-950
    after:absolute
    after:left-0
    after:-bottom-1.5
    after:h-[2px]
    after:w-0
    after:bg-gradient-to-r
    after:from-[#2a7d4b]
    after:to-[#2a7d4bcc]
    after:transition-all
    after:duration-300
    hover:after:w-full
  `;

  return (
    <>
      <header className="fixed top-5 left-0 right-0 z-50 flex justify-center px-4">
        <div
          className="
            w-full
            max-w-7xl
            rounded-[28px]
            border
            border-white/20
            bg-white/60
            backdrop-blur-3xl
            shadow-[0_20px_60px_rgba(15,23,42,0.12)]
            ring-1
            ring-white/30
          "
        >
          <div className="h-20 flex items-center justify-between px-6 lg:px-8">
            {/* Logo */}
            <Link to="/" className="group flex items-center gap-3">
              <img
                src="/mpj-horizontal-color.png"
                alt="MPJ FEST"
                className="
                  h-9
                  md:h-10
                  w-auto
                  object-contain
                  transition-transform
                  duration-300
                "
              />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-8">
              <nav className="flex items-center gap-8">
                {menus.map((item) => (
                  <SectionLink
                    key={item.label}
                    id={item.section}
                    className={sectionItemClass}
                  >
                    {item.label}
                  </SectionLink>
                ))}

                <Link to="/v" className={sectionItemClass}>
                  Voting
                </Link>
              </nav>

              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="
                    px-5
                    py-2.5
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white/70
                    text-slate-700
                    font-medium
                    whitespace-nowrap
                    transition-all
                    duration-300
                    hover:bg-white
                    hover:shadow-lg
                  "
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="
                    relative
                    overflow-hidden
                    rounded-2xl
                    px-6
                    py-2.5
                    font-semibold
                    text-white
                    whitespace-nowrap
                    transition-all
                    duration-300
                    hover:scale-[1.03]
                    hover:shadow-[0_12px_35px_rgba(16,185,129,0.35)]
                    bg-gradient-to-r
                    from-[#2a7d4b]
                    via-[#2a7d4b]
                    to-[#2a7d4bcc]
                  "
                >
                  Daftar
                </Link>

                <Link
                  to="/klaim-akun"
                  className="
                    px-5
                    py-2.5
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white/70
                    text-slate-700
                    font-medium
                    whitespace-nowrap
                    transition-all
                    duration-300
                    hover:bg-white
                    hover:shadow-lg
                  "
                >
                  Klaim Akun
                </Link>
              </div>
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setOpen(!open)}
              className="
                lg:hidden
                flex
                items-center
                justify-center
                w-11
                h-11
                rounded-2xl
                bg-white/70
                border
                border-slate-200
                text-slate-700
                transition
              "
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            className={`
              lg:hidden
              overflow-hidden
              transition-all
              duration-300
              ${open ? "max-h-[520px] opacity-100" : "max-h-0 opacity-0"}
            `}
          >
            <div className="border-t border-slate-200/60 px-6 py-6">
              <div className="flex flex-col gap-5">
                {menus.map((item) => (
                  <SectionLink
                    key={item.label}
                    id={item.section}
                    onClick={() => setOpen(false)}
                    className="
                      text-slate-700
                      font-medium
                      text-base
                      transition
                      hover:text-emerald-600
                    "
                  >
                    {item.label}
                  </SectionLink>
                ))}

                <Link
                  to="/v"
                  onClick={() => setOpen(false)}
                  className="
                    text-slate-700
                    font-medium
                    text-base
                    transition
                    hover:text-emerald-600
                  "
                >
                  Voting
                </Link>

                <div className="pt-3 flex flex-col gap-3">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="
                      w-full
                      text-center
                      rounded-2xl
                      border
                      border-slate-200
                      bg-white
                      py-3
                      font-medium
                      text-slate-700
                    "
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="
                      w-full
                      text-center
                      rounded-2xl
                      py-3
                      font-semibold
                      text-white
                      bg-gradient-to-r
                      from-[#2a7d4b]
                      via-[#2a7d4b]
                      to-[#2a7d4bcc]
                      shadow-lg
                    "
                  >
                    Daftar
                  </Link>

                  <Link
                    to="/klaim-akun"
                    onClick={() => setOpen(false)}
                    className="
                      w-full
                      text-center
                      rounded-2xl
                      border
                      border-slate-200
                      bg-white
                      py-3
                      font-medium
                      text-slate-700
                    "
                  >
                    Klaim Akun
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-28" />
    </>
  );
}
