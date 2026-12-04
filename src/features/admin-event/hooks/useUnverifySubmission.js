import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unverifySubmission } from "../api/submissionsApi";

/**
 * Batalkan verifikasi karya — status kembali ke pending supaya bisa
 * diperiksa ulang (bukan ditolak).
 */
export function useUnverifySubmission() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: unverifySubmission,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["submissions"] });
      qc.invalidateQueries({ queryKey: ["submission"] });
    },
  });
}
