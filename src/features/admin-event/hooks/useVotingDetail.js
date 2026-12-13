import { useQuery } from "@tanstack/react-query";

import { getVotingDetail } from "../api/votingService";

export function useVotingDetail(eventId) {
  return useQuery({
    queryKey: ["voting-detail", eventId],
    queryFn: () => getVotingDetail(eventId),
    enabled: !!eventId,
  });
}
