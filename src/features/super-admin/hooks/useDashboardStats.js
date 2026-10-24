import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useDashboardStats(festivalId) {
  return useQuery({
    queryKey: ["dashboard-stats", festivalId],
    queryFn: async () => {
      const { data } = await api.get("/admin/dashboard/stats", {
        params: festivalId && festivalId !== "all" ? { festival_id: festivalId } : {},
      });
      return data;
    },
  });
}
