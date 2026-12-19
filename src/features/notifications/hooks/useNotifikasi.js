import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { notifikasiApi } from "../api";

/** Lonceng notifikasi: daftar + jumlah belum dibaca (diulang tiap 1 menit). */
export function useNotifikasi() {
  return useQuery({
    queryKey: ["notifikasi"],
    queryFn: () => notifikasiApi.daftar(40),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}

/** Tandai notifikasi dibaca (satu atau semua). */
export function useTandaiDibaca() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id) => notifikasiApi.tandaiDibaca(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ["notifikasi"] }),
  });
}
