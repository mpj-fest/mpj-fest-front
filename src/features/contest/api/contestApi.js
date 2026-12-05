import api from "@/lib/axios";

/** GET /contests — daftar lomba beserta stats peserta & karya. */
export const getContests = async (festivalId) => {
  const params = {};
  if (festivalId && festivalId !== "all") {
    params.festival_id = festivalId;
  }
  const { data } = await api.get("/contests", { params });
  return data;
};

/** Verifikasi karya peserta (super admin / panitia lomba). */
export const verifyKarya = async (submissionId) => {
  const { data } = await api.put(`/admin/submissions/${submissionId}/verify`);
  return data;
};

/** Batalkan verifikasi karya — kembali ke antrean (pending), bukan ditolak. */
export const unverifyKarya = async (submissionId) => {
  const { data } = await api.put(`/admin/submissions/${submissionId}/unverify`);
  return data;
};

/** GET /contests/{eventId}/participants — daftar peserta + karya satu lomba. */
export const getContestParticipants = async (eventId, festivalId, filters = {}) => {
  const params = { ...filters };
  if (festivalId && festivalId !== "all") {
    params.festival_id = festivalId;
  }
  const { data } = await api.get(`/contests/${eventId}/participants`, { params });
  return data;
};
