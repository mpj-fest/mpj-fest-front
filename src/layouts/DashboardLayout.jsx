import { Outlet } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import Header from "@/components/dashboard/Header";
import FloatingContact from "@/components/dashboard/FloatingContact";

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop (lg+) */}
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        {/* pb-32 memberi ruang bottom-nav HP; lg kembali normal */}
        <main className="p-4 pb-32 pt-4 sm:p-6 lg:px-8 lg:pb-8 lg:pt-6">
          <Outlet />
        </main>

        {/* Stempel build: pembeda cepat bundel lama vs baru di browser user */}
        <div className="px-4 pb-24 text-center text-[10px] font-medium tracking-wide text-slate-400 sm:px-6 lg:px-8 lg:pb-4">
          build {typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "dev"}
        </div>
      </div>

      {/* Bottom nav khusus HP */}
      <MobileBottomNav />

      {/* WA admin + back-to-top (muncul setelah login) */}
      <FloatingContact />
    </div>
  );
}
