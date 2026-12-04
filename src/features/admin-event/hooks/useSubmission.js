import { useQuery } from "@tanstack/react-query";

import { getSubmission } from "../api/submissionsApi";

export function useSubmission(id, festivalId, eventId) {
  return useQuery({
    queryKey: ["submission", id, festivalId, eventId],

    queryFn: () => getSubmission(id, festivalId, eventId),

    enabled: !!id,
  });
}
