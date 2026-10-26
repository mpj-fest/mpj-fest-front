import { useQuery } from "@tanstack/react-query";
import { getContests } from "../api/contestApi";

export const useContests = (festivalId) => {
  return useQuery({
    queryKey: ["contests", festivalId],
    queryFn: () => getContests(festivalId),
  });
};
