import { useQuery } from "@tanstack/react-query";

import { getSubmissions } from "../api/submissionsApi";

export function useSubmissions(festivalId, eventId) {
  return useQuery({
    queryKey: ["submissions", festivalId, eventId],

    queryFn: () => getSubmissions(festivalId, eventId),
  });
}
