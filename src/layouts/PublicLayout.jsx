import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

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

  return (
    <>
      <Navbar />
      <main id="konten-utama" tabIndex={-1} className="min-h-[45vh] scroll-mt-20 wrap-anywhere">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
