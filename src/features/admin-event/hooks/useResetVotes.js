import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resetVotes } from "../api/votingService";

/**
 * Reset suara voting (Super Admin).
 * Setelah berhasil, cache voting/leaderboard dianggap basi supaya angka
 * di halaman langsung ikut nol.
 */
export function useResetVotes() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, payload }) => resetVotes(eventId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["voting"] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
      qc.invalidateQueries({ queryKey: ["public-voting"] });
    },
  });
}
