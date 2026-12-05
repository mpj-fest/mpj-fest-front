import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unverifyKarya, verifyKarya } from "../api/contestApi";

/**
 * Aksi verifikasi karya dari halaman Peserta Lomba.
 *
 * Setelah sukses, daftar peserta lomba dan ringkasan lomba di-invalidate
 * supaya badge status di tabel langsung ikut berubah tanpa reload.
 */
const useKaryaStatusMutation = (mutationFn) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contest-participants"] });
      qc.invalidateQueries({ queryKey: ["contests"] });
      qc.invalidateQueries({ queryKey: ["submissions"] });
      qc.invalidateQueries({ queryKey: ["public-voting"] });
    },
  });
};

export const useVerifyKarya = () => useKaryaStatusMutation(verifyKarya);

export const useUnverifyKarya = () => useKaryaStatusMutation(unverifyKarya);
