import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getPaymentConfig,
  savePaymentConfig,
  verifyPayment,
} from "../api/manualPaymentApi";

export function usePaymentConfig(enabled = true) {
  return useQuery({
    queryKey: ["payment-config"],
    queryFn: getPaymentConfig,
    staleTime: 5 * 60 * 1000,
    // Modal/panel beli vote di halaman PUBLIK tidak boleh memuat konfigurasi
    // saat tertutup — endpoint ini butuh auth → 401 → interceptor melempar
    // pengunjung ke /login. Fetch hanya ketika dibuka (voter sudah login).
    enabled,
  });
}

export function useSavePaymentConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: savePaymentConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-config"] });
    },
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ registrationId, action, alasan }) =>
      verifyPayment(registrationId, action, alasan),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["registration"] });
    },
  });
}
