import { useState } from "react";
import { ExternalLink, ShieldAlert, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

import AccountEntryLayout from "@/features/auth/components/AccountEntryLayout";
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
    <AccountEntryLayout title="Klaim Akun Pesantren" badge="Admin Pesantren" intro="Cari pesantren dengan Nomor Induk Pesantren (NIP), lalu isi data pengurus untuk mengajukan akun admin." help={
      <>
        <h2 className="font-bold text-green-900">Belum punya NIP?</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">Urus data pesantren di MPJ Apps untuk mendapatkan NIP. NIAM berbeda: itu nomor anggota yang dipakai untuk masuk.</p>
        <a href={import.meta.env.VITE_MPJ_APPS_URL || "https://apps.mediapondokjatim.id"} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-green-800 underline underline-offset-4">Buka MPJ Apps <ExternalLink size={14} aria-hidden="true" /></a>
        <p className="mt-3 border-t border-green-900/10 pt-3 text-sm text-slate-700">Anggota tidak perlu klaim. Akun dibuatkan Admin Pesantren.</p>
        <Link to="/login" className="inline-flex min-h-11 items-center text-sm font-bold text-green-800 underline underline-offset-4">Masuk ke akun yang sudah ada</Link>
      </>
    }>
        <NipSearchForm onSearch={handleSearch} loading={checkNip.isPending} />

        {/* NIP tidak ditemukan */}
        {notFound && (
          <div role="alert" className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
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
          <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pesanError}
          </div>
        )}

        {/* Pesantren sudah punya admin */}
        {pesantren?.sudah_punya_admin && (
          <div role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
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
              <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                Pesantren ini berstatus <strong>non-aktif</strong> di MPJApps,
                sehingga belum bisa dipakai untuk mendaftarkan peserta. Hubungi
                panitia MPJ.
              </div>
            )}
          </>
        )}

    </AccountEntryLayout>
  );
}
