import { useQuery } from "@tanstack/react-query";
import {
  getMyAttendance,
  getInstitutionAttendance,
} from "../api/attendanceReportApi";

/** Riwayat kehadiran peserta yang login. */
export const useMyAttendance = () =>
  useQuery({
    queryKey: ["my-attendance"],
    queryFn: getMyAttendance,
  });

/** Kehadiran anggota sebuah pesantren (opsional per event). */
export const useInstitutionAttendance = (institutionId, params = {}) =>
  useQuery({
    queryKey: ["institution-attendance", institutionId, params],
    queryFn: () => getInstitutionAttendance(institutionId, params),
    enabled: !!institutionId,
  });
