import { useMutation, useQueryClient } from "@tanstack/react-query";

import { registrationApi } from "../api/registrationApi";

/** Fase C: daftarkan LEMBAGA sebagai peserta lomba. */
export const useRegisterLembaga = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registrationApi.registerLembaga,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
    },
  });
};

/** Fase B: daftarkan beberapa anggota lembaga ke event non-lomba. */
export const useBulkRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registrationApi.bulkRegister,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
    },
  });
};
