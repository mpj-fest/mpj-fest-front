import { useQuery } from "@tanstack/react-query";

import { activityDiscountApi } from "../api/activityDiscountApi";

/**
 * Rincian harga acara/Multaqo (HTM, potongan, total).
 *
 * Hanya dipanggil untuk event non-lomba yang berbayar; server menolak event
 * lomba karena potongan lomba memakai aturan bundling.
 */
export function useActivityQuote(eventId, enabled = true) {
  return useQuery({
    queryKey: ["activity-quote", String(eventId)],
    queryFn: () => activityDiscountApi.quote(eventId),
    enabled: Boolean(eventId) && enabled,
    staleTime: 30_000,
    retry: false,
  });
}
