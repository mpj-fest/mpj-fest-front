import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getAdminVotePurchases,
  verifyVotePurchase,
} from "@/api/votingApi";

export function useAdminVotePurchases() {
  return useQuery({
    queryKey: ["admin-vote-purchases"],
    queryFn: () => getAdminVotePurchases(),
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
