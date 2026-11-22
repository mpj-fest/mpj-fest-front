import api from "@/lib/axios";

/**
 * Potongan registrasi ACARA / MULTLAQO.
 *
 * Nilai potongan tidak pernah dikirim dari frontend — semua dihitung server
 * dari aturan yang diisi panitia. Frontend hanya menampilkan hasilnya.
 */
export const activityDiscountApi = {
  /** Rincian harga acara sebelum tombol bayar ditekan. */
  quote: async (eventId) => {
    const res = await api.get("/registrations/activity-quote", {
      params: { event_id: eventId },
    });
    return res.data;
  },

  adminList: async (festivalId) => {
    const res = await api.get("/admin/activity-discounts", {
      params: festivalId ? { festival_id: festivalId } : {},
    });
    return res.data;
  },

  create: async (payload) => {
    const res = await api.post("/admin/activity-discounts", payload);
    return res.data;
  },

  update: async (id, payload) => {
    const res = await api.put(`/admin/activity-discounts/${id}`, payload);
    return res.data;
  },

  remove: async (id) => {
    const res = await api.delete(`/admin/activity-discounts/${id}`);
    return res.data;
  },
};
