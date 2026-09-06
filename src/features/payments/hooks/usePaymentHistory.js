import { useQuery } from "@tanstack/react-query";

import { getPaymentHistory } from "../api/getPaymentHistory";

export function usePaymentHistory(festivalId, status = "all") {
  return useQuery({
    queryKey: ["payments", festivalId, status],
    queryFn: () => getPaymentHistory(festivalId, status),
    enabled: festivalId !== null,
  });
}
