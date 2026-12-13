import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { setupVoting } from "../api/votingService";

export function useSetupVoting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, payload }) => setupVoting(eventId, payload),

    onSuccess: (_result, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ["voting", eventId] });
      toast.success("Pengaturan voting berhasil disimpan");
    },

    onError: (err) => {
      toast.error(
        err.response?.data?.message || "Gagal menyimpan pengaturan voting",
      );
    },
  });
}
