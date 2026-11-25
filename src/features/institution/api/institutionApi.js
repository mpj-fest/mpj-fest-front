import api from "@/lib/axios";

// Data master lembaga & anggota (sumber: MPJApps, via backend MPJ Fest)
export const institutionApi = {
  // GET /my/institutions — lembaga milik user yang login (+ penanda Admin Pesantren)
  myInstitutions: async () => {
    const res = await api.get("/my/institutions");
    return res.data;
  },

  // GET /institutions?search= — pencarian lembaga
  search: async (search = "") => {
    const res = await api.get("/institutions", {
      params: search ? { search } : {},
    });
    return res.data;
  },

  // GET /institutions/{id} — detail lembaga
  detail: async (mpjappsId) => {
    const res = await api.get(`/institutions/${mpjappsId}`);
    return res.data;
  },

  // GET /institutions/{id}/members — anggota lembaga (Admin Pesantren/panitia)
  members: async (mpjappsId, params = {}) => {
    const res = await api.get(`/institutions/${mpjappsId}/members`, { params });
    return res.data;
  },

  // GET /my/institutions/{id}/admin-contact — kontak Admin Pesantren (untuk anggota)
  adminContact: async (mpjappsId) => {
    const res = await api.get(`/my/institutions/${mpjappsId}/admin-contact`);
    return res.data;
  },

  // ── Fase G: akun anggota dikelola Admin Pesantren ──
  provisionAccounts: async (institutionId, memberMpjappsIds) => {
    const res = await api.post("/admin-pesantren/members/accounts", {
      institution_id: institutionId,
      member_mpjapps_ids: memberMpjappsIds,
    });
    return res.data;
  },

  resetMemberPassword: async (userId) => {
    const res = await api.post(
      `/admin-pesantren/members/${userId}/reset-password`
    );
    return res.data;
  },
};
