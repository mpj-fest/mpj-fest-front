import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createTimeline,
  deleteTimeline,
  getTimelines,
  updateTimeline,
} from "../api/timelineApi";

const KEY = ["admin-festival-timelines"];

export function useTimelines(params = {}) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => getTimelines(params),
  });
}

/** Perubahan timeline harus ikut menyegarkan landing publik. */
function invalidateAll(queryClient) {
  queryClient.invalidateQueries({ queryKey: KEY });
  queryClient.invalidateQueries({ queryKey: ["active-festival"] });
}

export function useSaveTimeline() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? updateTimeline(id, payload) : createTimeline(payload),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useDeleteTimeline() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTimeline,
    onSuccess: () => invalidateAll(queryClient),
  });
}
