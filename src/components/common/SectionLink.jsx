import { Link, useLocation } from "react-router-dom";

// Link ke section di halaman beranda ("/"), mis. Festival/Event/Alur.
// Section tsb HANYA ada di LandingPage — <a href="#id"> mentah akan "mati"
// (hanya menambah hash tanpa scroll) saat diklik dari halaman lain seperti
// /login, /klaim-akun, atau dashboard. Komponen ini:
//   - sudah di "/"        → scroll halus langsung (klik berulang tetap jalan)
//   - di halaman lain     → navigasi SPA ke "/#id", LandingPage yang scroll
export default function SectionLink({ id, className, children, onClick }) {
  const location = useLocation();

  const scrollToSection = () => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Link
      to={`/#${id}`}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        if (location.pathname === "/") {
          e.preventDefault();
          scrollToSection();
        }
        // Beda halaman: biarkan Link navigasi ke "/#id" —
        // LandingPage punya efek scroll-to-hash setelah render.
      }}
    >
      {children}
    </Link>
  );
}
