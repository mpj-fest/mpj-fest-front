import api from "@/lib/axios";

// ── Fase E: kehadiran ────────────────────────────────────────────────

/** Riwayat kehadiran peserta yang login (non-lomba & perwakilan lomba). */
export const getMyAttendance = async () => {
  const { data } = await api.get("/my-attendance");
  return data;
};

/** Kehadiran anggota sebuah pesantren (Admin Pesantren/panitia). */
export const getInstitutionAttendance = async (institutionId, params = {}) => {
  const { data } = await api.get(`/institutions/${institutionId}/attendance`, {
    params,
  });
  return data;
};

// ── Laporan panitia (rekap) ──────────────────────────────────────────

/** Rekap per event + total (super_admin/admin_event). */
export const getReportSummary = async (params = {}) => {
  const { data } = await api.get("/reports/summary", { params });
  return data;
};

/** Daftar peserta sebuah event (untuk ekspor/cetak). */
export const getReportParticipants = async (eventId, params = {}) => {
  const { data } = await api.get(`/reports/events/${eventId}/participants`, {
    params,
  });
  return data;
};
