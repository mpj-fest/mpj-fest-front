import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  cancelVotePurchase,
  deleteVotePurchase,
  getAdminVotePurchases,
  verifyVotePurchase,
} from "@/api/votingApi";

export function useAdminVotePurchases() {
  return useQuery({
    queryKey: ["admin-vote-purchases"],
    queryFn: () => getAdminVotePurchases(),
    select: (response) => response?.data?.data || [],
  });
}

export function useVerifyVotePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }) => verifyVotePurchase(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vote-purchases"] });
    },
  });
}

/** Batalkan persetujuan pembelian vote → kembali menunggu verifikasi. */
export function useCancelVotePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelVotePurchase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vote-purchases"] });
    },
  });
}

/** Hapus data pembelian vote (mis. unggahan uji coba). */
export function useDeleteVotePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteVotePurchase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vote-purchases"] });
    },
  });
}
