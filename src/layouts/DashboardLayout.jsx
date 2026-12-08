/* global __BUILD_ID__ -- diisi Vite define saat build */
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import Header from "@/components/dashboard/Header";
import FloatingContact from "@/components/dashboard/FloatingContact";

export default function DashboardLayout() {
  // Stempel build hanya untuk pengembang/support (?debug=1), tidak tampil ke peserta.
  const tampilkanBuild =
    typeof __BUILD_ID__ === "string" &&
    (import.meta.env.DEV ||
      new URLSearchParams(window.location.search).get("debug") === "1");

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop (lg+) */}
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        {/* pb-32 memberi ruang bottom-nav HP; lg kembali normal */}
        <main className="dashboard-content min-w-0 p-4 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>

        {/* Stempel build: pembeda cepat bundel lama vs baru, hanya saat ?debug=1 */}
        {tampilkanBuild ? (
          <div className="px-4 pb-24 text-center text-[10px] font-medium tracking-wide text-slate-400 sm:px-6 lg:px-8 lg:pb-4">
            build {__BUILD_ID__}
          </div>
        ) : null}
      </div>

      {/* Bottom nav khusus HP */}
      <MobileBottomNav />

      {/* WA admin + back-to-top (muncul setelah login) */}
      <FloatingContact />
    </div>
  );
}
