import api from "@/lib/axios";

/**
 * Bundling lintas lomba: harga dihitung server dari tabel `bundle_tiers`,
 * frontend hanya menampilkan pratinjau (quote) sebelum mendaftar.
 */
export const bundlingApi = {
  quote: async ({ eventIds, institutionId }) => {
    const res = await api.post("/registrations/lembaga/quote", {
      event_ids: eventIds,
      institution_id: institutionId,
    });
    return res.data;
  },

  register: async ({ eventIds, institutionId, picUserId, picMpjappsId }) => {
    const res = await api.post("/registrations/lembaga/bundle", {
      event_ids: eventIds,
      institution_id: institutionId,
      pic_user_id: picUserId || null,
      pic_mpjapps_id: picMpjappsId || null,
    });
    return res.data;
  },

  tiers: async (params = {}) => {
    const res = await api.get("/bundle-tiers", { params });
    return res.data;
  },

  adminTiers: async (params = {}) => {
    const res = await api.get("/admin/bundle-tiers", { params });
    return res.data;
  },

  createTier: async (payload) => {
    const res = await api.post("/admin/bundle-tiers", payload);
    return res.data;
  },

  updateTier: async (id, payload) => {
    const res = await api.put(`/admin/bundle-tiers/${id}`, payload);
    return res.data;
  },

  deleteTier: async (id) => {
    const res = await api.delete(`/admin/bundle-tiers/${id}`);
    return res.data;
  },
};
