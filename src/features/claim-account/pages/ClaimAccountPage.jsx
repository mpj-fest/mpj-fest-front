import { useRef, useState } from "react";
import { ExternalLink, RefreshCw, ShieldAlert, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

import AccountEntryLayout from "@/features/auth/components/AccountEntryLayout";
import { Skeleton } from "@/components/shared/Skeleton";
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
  const [nipTerakhir, setNipTerakhir] = useState("");
  const [bisaDiulang, setBisaDiulang] = useState(false);

  const checkNip = useCheckNip();

  // Nomor urut permintaan: bila pengguna mencari NIP lain sebelum jawaban
  // pertama datang, jawaban lama tidak boleh menimpa hasil yang baru.
  const urutan = useRef(0);

  // NIP diubah: hasil NIP sebelumnya tidak berlaku lagi, termasuk jawaban yang
  // masih di perjalanan.
  const handleUbah = () => {
    urutan.current += 1;
    checkNip.reset();
    setPesantren(null);
    setNotFound(false);
    setPesanError(null);
    setBisaDiulang(false);
  };

  const handleSearch = async (nip) => {
    const urutanIni = ++urutan.current;

    setNipTerakhir(nip);
    setPesantren(null);
    setNotFound(false);
    setPesanError(null);
    setBisaDiulang(false);

    if (!navigator.onLine) {
      setPesanError("Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.");
      setBisaDiulang(true);
      return;
    }

    try {
      const result = await checkNip.mutateAsync(nip);

      if (urutanIni !== urutan.current) return;

      setPesantren(result.data);
    } catch (error) {
      if (urutanIni !== urutan.current) return;

      const status = error.response?.status;

      if (status === 404) {
        setNotFound(true);
        return;
      }

      if (status === 429) {
        setPesanError("Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.");
        setBisaDiulang(true);
        return;
      }

      // 503 / jaringan putus / server error: layanan luar sedang bermasalah,
      // bukan NIP-nya salah — tawarkan tombol "Coba lagi".
      setBisaDiulang(status === 503 || !status || status >= 500);
      setPesanError(
        error.response?.data?.message ||
          "Terjadi kesalahan saat menghubungi layanan. Silakan coba lagi.",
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
        <NipSearchForm onSearch={handleSearch} onUbah={handleUbah} loading={checkNip.isPending} />

        {/* Sedang mencari — skeleton menyerupai kartu hasil supaya tata letak tidak melompat */}
        {checkNip.isPending && (
          <div className="mt-6 space-y-3" aria-live="polite" aria-busy="true">
            <span className="sr-only">Mencari data pesantren…</span>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-3 h-6 w-2/3" />
              <Skeleton className="mt-4 h-3 w-1/2" />
              <Skeleton className="mt-2 h-3 w-2/5" />
            </div>
          </div>
        )}

        {/* NIP tidak ditemukan */}
        {notFound && (
          <div role="alert" className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <SearchX size={26} className="mx-auto text-slate-500" />

            <p className="mt-3 font-semibold text-slate-800">
              NIP tidak ditemukan
            </p>

            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-500">
              Pastikan NIP sudah benar dan pesantren sudah terdaftar di MPJ Apps.
              Data diambil langsung dari MPJ Apps, jadi bila pesantren baru saja
              didaftarkan, coba lagi beberapa saat lagi.
            </p>

            {nipTerakhir && (
              <button
                type="button"
                onClick={() => handleSearch(nipTerakhir)}
                disabled={checkNip.isPending}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-green-900/15 bg-white px-4 text-sm font-semibold text-green-900 transition hover:bg-green-50 disabled:opacity-60"
              >
                <RefreshCw size={15} aria-hidden="true" /> Coba lagi
              </button>
            )}
          </div>
        )}

        {pesanError && (
          <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{pesanError}</p>

            {bisaDiulang && nipTerakhir && (
              <button
                type="button"
                onClick={() => handleSearch(nipTerakhir)}
                disabled={checkNip.isPending}
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-60"
              >
                <RefreshCw size={15} aria-hidden="true" />
                {checkNip.isPending ? "Mencoba…" : "Coba lagi"}
              </button>
            )}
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
