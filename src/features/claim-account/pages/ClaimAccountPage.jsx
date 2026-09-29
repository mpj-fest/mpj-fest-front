import { useState } from "react";
import { ArrowLeft, ExternalLink, ShieldAlert, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

import NipSearchForm from "../components/NipSearchForm";
import PesantrenCard from "../components/PesantrenCard";
import PesantrenClaimForm from "../components/PesantrenClaimForm";
import { useCheckNip } from "../hooks/useCheckNip";

/**
 * Klaim akun ADMIN PESANTREN memakai NIP (Nomor Induk Pesantren).
 *
 * - Klaim NIAM sudah dihentikan (11 Sep 2026).
 * - Anggota tidak klaim akun: akunnya dibuatkan Admin Pesantren.
 * - Satu pesantren hanya boleh punya satu akun Admin Pesantren.
 */
export default function ClaimAccountPage() {
  const [pesantren, setPesantren] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [pesanError, setPesanError] = useState(null);

  const checkNip = useCheckNip();

  const handleSearch = async (nip) => {
    setPesantren(null);
    setNotFound(false);
    setPesanError(null);

    try {
      const result = await checkNip.mutateAsync(nip);

      setPesantren(result.data);
    } catch (error) {
      const status = error.response?.status;

      if (status === 404) {
        setNotFound(true);
        return;
      }

      if (status === 429) {
        toast.error(
          "Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.",
          { duration: 6000 },
        );
        return;
      }

      setPesanError(
        error.response?.data?.message ||
          "Terjadi kesalahan. Silakan coba lagi.",
      );
    }
  };

  return (
    <section className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-yellow-50 px-4 py-10">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold">Klaim Akun</h1>

        <p className="mx-auto mt-2 max-w-md text-center text-sm text-slate-500">
          Khusus <strong>Admin Pesantren</strong> (pengurus/PIC pesantren),
          memakai <strong>NIP</strong>. Anggota tidak perlu klaim akun — akunnya
          dibuatkan otomatis oleh Admin Pesantren.
        </p>

        <div className="mt-5 mb-6 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-green-600"
          >
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </Link>
        </div>

        <NipSearchForm onSearch={handleSearch} loading={checkNip.isPending} />

        {/* NIP tidak ditemukan */}
        {notFound && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <SearchX size={26} className="mx-auto text-slate-400" />

            <p className="mt-3 font-semibold text-slate-800">
              NIP tidak ditemukan
            </p>

            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-500">
              Pastikan NIP sudah benar dan pesantren sudah terdaftar di MPJApps.
              Bila pesantren baru didaftarkan, minta panitia MPJ menyinkronkan
              data pesantren terlebih dahulu.
            </p>
          </div>
        )}

        {pesanError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pesanError}
          </div>
        )}

        {/* Pesantren sudah punya admin */}
        {pesantren?.sudah_punya_admin && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
            <ShieldAlert size={26} className="mx-auto text-amber-600" />

            <p className="mt-3 font-semibold text-amber-900">
              Pesantren ini sudah memiliki akun Admin Pesantren
            </p>

            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-amber-800">
              Satu pesantren hanya boleh punya <strong>satu</strong> akun admin.
              {pesantren.nama_admin
                ? ` Pemegang akun saat ini: ${pesantren.nama_admin}.`
                : ""}{" "}
              Bila sandi hilang atau pengurus berganti, hubungi panitia MPJ untuk
              setel ulang / alihkan akun.
            </p>
          </div>
        )}

        {pesantren && !pesantren.sudah_punya_admin && (
          <>
            <PesantrenCard data={pesantren} />

            {pesantren.is_active ? (
              <PesantrenClaimForm pesantren={pesantren} />
            ) : (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                Pesantren ini berstatus <strong>non-aktif</strong> di MPJApps,
                sehingga belum bisa dipakai untuk mendaftarkan peserta. Hubungi
                panitia MPJ.
              </div>
            )}
          </>
        )}

        {/* Backlink ke MPJApps untuk mendapatkan NIP */}
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Belum punya NIP?</p>

          <p className="mt-1 leading-relaxed text-emerald-800">
            NIP (Nomor Induk Pesantren) diterbitkan di <strong>MPJApps</strong>.
            Daftarkan/urus data pesantren Anda di sana, lalu klaim akun di sini.
          </p>

          <a
            href={
              import.meta.env.VITE_MPJ_APPS_URL || "https://apps.mediapondokjatim.id"
            }
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <ExternalLink size={14} />
            Buka MPJApps
          </a>
        </div>
      </div>
    </section>
  );
}
