import { useQuery } from "@tanstack/react-query";
import { getVoteVoters } from "../api/votingService";

/** Data peserta (pemilih) vote untuk satu event. */
export function useVoteVoters(eventId) {
  return useQuery({
    queryKey: ["vote-voters", eventId],
    queryFn: () => getVoteVoters(eventId),
    enabled: !!eventId,
  });
}
