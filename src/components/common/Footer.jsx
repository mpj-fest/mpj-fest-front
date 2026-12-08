import { Link } from "react-router-dom";
import { publicMenu } from "@/config/publicMenu";

export default function Footer() {
  return (
    <footer className="border-t border-green-900/10 bg-fest-canvas text-slate-700">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
          <div>
            <Link to="/" className="inline-flex min-h-11 items-center"><img src="/mpj-horizontal-color.png" alt="MPJ Fest – Beranda" className="h-8 w-auto" /></Link>
            <p className="mt-1 text-sm">Komunitas Media Pondok Pesantren se-Jawa Timur.</p>
          </div>
          <div>
            <nav aria-label="Tautan di bagian bawah" className="flex flex-wrap gap-x-4">
              {publicMenu.slice(1).map(({ to, label }) => <Link key={to} to={to} className="inline-flex min-h-11 items-center text-sm font-semibold text-green-800 hover:underline">{label}</Link>)}
              <Link to="/klaim-akun" className="inline-flex min-h-11 items-center text-sm font-semibold text-green-800 hover:underline">Klaim Akun</Link>
            </nav>
            <a href="mailto:media.pondokjatim@gmail.com" className="inline-flex min-h-11 items-center break-all text-sm hover:underline">media.pondokjatim@gmail.com</a>
          </div>
        </div>
        <p className="mt-4 border-t border-green-900/10 pt-4 text-xs">© {new Date().getFullYear()} MPJ Fest</p>
      </div>
    </footer>
  );
}
