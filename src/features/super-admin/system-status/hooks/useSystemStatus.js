import { useQuery } from "@tanstack/react-query";

import { systemStatusApi } from "../api/systemStatusApi";

/**
 * Status server produksi. Diperbarui otomatis tiap 30 detik supaya halaman
 * ini bisa dibiarkan terbuka sebagai papan pantau.
 */
export const useSystemStatus = (options = {}) =>
  useQuery({
    queryKey: ["system-status"],
    queryFn: systemStatusApi.show,
    refetchInterval: options.refetchInterval ?? 30000,
    // tetap segarkan saat tab kembali dibuka
    refetchOnWindowFocus: true,
    // metrik server tidak perlu di-cache lama
    staleTime: 0,
    retry: 1,
    ...options,
  });
