import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";

export default function PublicLayout() {
  const location = useLocation();

  const navigationType = useNavigationType();
  const hideLayout = location.pathname === "/v" || location.pathname.startsWith("/v/");

  useEffect(() => {
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash, navigationType]);

  if (hideLayout) {
    return <Outlet />;
  }

  const page = location.pathname.replace(/\/+$/, "") || "/";
  const useMasthead = ["/", "/kegiatan", "/jadwal", "/panduan", "/arsip-juara", "/login"].includes(page);

  return (
    <div className="mpj-public-shell flex min-h-dvh flex-col">
      <Navbar />
      <main id="konten-utama" tabIndex={-1} className={`flex min-w-0 flex-1 flex-col scroll-mt-20 wrap-anywhere ${useMasthead ? "" : "bg-fest-canvas"}`}>
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
