import { useQuery } from "@tanstack/react-query";
import { ticketApi } from "../api/ticketApi";
import { ticketPollInterval } from "./ticketPoll";

export function useTicket(registrationId) {
  return useQuery({
    queryKey: ["ticket", registrationId],

    queryFn: () => ticketApi.getTicket(registrationId),

    enabled: !!registrationId,

    // React Query v5 passes the Query object, not the response data.
    refetchInterval: ticketPollInterval,

    // optional biar gak spam refetch saat tab tidak aktif
    refetchIntervalInBackground: false,
  });
}