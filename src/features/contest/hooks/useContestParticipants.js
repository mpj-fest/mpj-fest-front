import { useQuery } from "@tanstack/react-query";
import { getContestParticipants } from "../api/contestApi";

export const useContestParticipants = (eventId, festivalId, filters = {}) => {
  return useQuery({
    queryKey: ["contest-participants", eventId, festivalId, filters],
    queryFn: () => getContestParticipants(eventId, festivalId, filters),
    enabled: !!eventId,
  });
};
