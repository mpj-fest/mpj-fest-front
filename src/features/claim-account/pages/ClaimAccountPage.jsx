import { useState } from "react";
import { ArrowLeft, ShieldAlert, UserCog, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import ClaimRegisterForm from "../components/ClaimRegisterForm";

import NiamSearchForm from "../components/NiamSearchForm";

import MemberCard from "../components/MemberCard";

import NotFoundMember from "../components/NotFoundMember";

import { useCheckNiam } from "../hooks/useCheckNiam";

export default function ClaimAccountPage() {
  const [member, setMember] = useState(null);

  const [notFound, setNotFound] = useState(false);

  // Fase G: hanya Admin Pesantren yang boleh klaim akun
  const [bukanAdmin, setBukanAdmin] = useState(false);

  const checkNiam = useCheckNiam();

  const handleSearch = async (values) => {
    setMember(null);
    setNotFound(false);
    setBukanAdmin(false);

    try {
      const result = await checkNiam.mutateAsync(values.niam);

      // Anggota biasa tidak perlu (dan tidak boleh) klaim akun sendiri
      if (!result?.data?.is_admin_lembaga) {
        setBukanAdmin(true);
        return;
      }

      setMember(result.data);
    } catch (error) {
      const status = error.response?.status;

      // NIAM tidak ditemukan di data MPJ
      if (status === 404) {
        setNotFound(true);
        return;
      }

      // Rate limit API (throttle) — beri tahu pengguna agar tidak bingung
      if (status === 429) {
        toast.error(
          "Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.",
          { duration: 6000 },
        );
        return;
      }

      toast.error(
        error.response?.data?.message ||
          "Terjadi kesalahan. Silakan coba lagi.",
      );
    }
  };

  return (
    <section
      className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
    "
    >
      <div
        className="
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        "
      >
        <h1
          className="
          text-3xl
          font-bold
          text-center
          mb-6
          "
        >
          Klaim Akun
        </h1>

        <p className="mx-auto -mt-2 mb-4 max-w-md text-center text-sm text-slate-500">
          Halaman ini <strong>khusus Admin Pesantren</strong> (pengurus
          pesantren). Anggota tidak perlu klaim akun — akunnya dibuatkan otomatis
          oleh Admin Pesantren.
        </p>

        <div className="mb-6 mt-5 flex justify-center">
          <Link
            to="/"
            className="
      inline-flex
      items-center
      gap-2

      text-sm
      font-medium

      text-slate-500

      transition-colors

      hover:text-green-600
    "
          >
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </Link>
        </div>

        <NiamSearchForm onSearch={handleSearch} loading={checkNiam.isPending} />

        {/* Usul: backlink ke MPJApps untuk mendapatkan NIAM/NIP */}
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Belum punya NIAM atau NIP?</p>

          <p className="mt-1 leading-relaxed text-emerald-800">
            Data pesantren (NIP) dan anggota media (NIAM) bersumber dari{" "}
            <strong>MPJApps</strong>. Urus/ajukan datanya di MPJApps lebih dulu,
            setelah itu baru klaim akun di sini.
          </p>

          <a
            href={import.meta.env.VITE_MPJ_APPS_URL || "https://mpj.demotesting.fun"}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <ExternalLink size={14} />
            Buka MPJApps
          </a>
        </div>

        {member && (
          <>
            <MemberCard data={member} />

            <ClaimRegisterForm member={member} />
          </>
        )}
        {notFound && <NotFoundMember />}

        {bukanAdmin && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
            <ShieldAlert
              size={28}
              className="mx-auto text-amber-600"
            />

            <p className="mt-3 font-semibold text-amber-900">
              Klaim akun khusus Admin Pesantren
            </p>

            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-amber-800">
              NIAM ini terdaftar sebagai <strong>anggota biasa</strong>. Anggota
              tidak perlu klaim akun — akun anggota dibuatkan otomatis oleh
              Admin Pesantren. Silakan hubungi pengurus pesantren Anda.
            </p>

            <Link
              to="/login"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              <UserCog size={16} />
              Saya Admin Pesantren — Masuk
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
