import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getPaymentConfig,
  savePaymentConfig,
  verifyPayment,
} from "../api/manualPaymentApi";

export function usePaymentConfig() {
  return useQuery({
    queryKey: ["payment-config"],
    queryFn: getPaymentConfig,
    staleTime: 5 * 60 * 1000,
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
    mutationFn: ({ registrationId, action }) =>
      verifyPayment(registrationId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["my-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["registration"] });
    },
  });
}
