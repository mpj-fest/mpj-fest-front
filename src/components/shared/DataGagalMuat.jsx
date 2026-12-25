import { useMemo, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { daftarGagalMuat } from "@/utils/dataGagalMuat";

/**
 * Pemberitahuan bila data halaman gagal diambil (sinyal putus, server
 * bermasalah). Tanpa ini halaman menampilkan "Belum ada data", padahal datanya
 * ada. Dipasang sekali di main.jsx supaya berlaku untuk semua halaman.
 */
export default function DataGagalMuat() {
  const queryClient = useQueryClient();
  const cache = queryClient.getQueryCache();

  const langganan = useMemo(
    () => (beriTahu) => cache.subscribe(beriTahu),
    [cache],
  );
  const jumlah = useSyncExternalStore(
    langganan,
    () => daftarGagalMuat(cache.getAll()).length,
  );

  if (jumlah === 0) return null;

  const muatUlang = () =>
    daftarGagalMuat(cache.getAll()).forEach((query) =>
      queryClient.refetchQueries({ queryKey: query.queryKey, exact: true }),
    );

  return (
    <div
      role="alert"
      className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-lg flex-col gap-3 rounded-xl border border-red-200 bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between lg:bottom-6"
    >
      <p className="text-sm text-slate-700">
        <span className="block font-semibold text-slate-900">
          Sebagian data gagal dimuat
        </span>
        Halaman ini bisa tampak kosong. Periksa koneksi, lalu coba lagi.
      </p>
      <button
        type="button"
        onClick={muatUlang}
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800 active:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      >
        <RefreshCw size={16} aria-hidden="true" /> Muat ulang data
      </button>
    </div>
  );
}
