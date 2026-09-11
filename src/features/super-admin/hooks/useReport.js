import { useQuery } from "@tanstack/react-query";
import { getReportSummary } from "@/features/attendance/api/attendanceReportApi";

/** Rekap laporan panitia (per event + total). */
export const useReportSummary = (params = {}) =>
  useQuery({
    queryKey: ["report-summary", params],
    queryFn: () => getReportSummary(params),
  });
