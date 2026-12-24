import api from "@/lib/axios";

/**
 * Klaim refund / cashback. Aplikasi TIDAK memindahkan uang:
 * panitia verifikasi lalu menandai sudah dicairkan + unggah bukti transfer.
 */
export const refundApi = {
  mine: async () => {
    const res = await api.get("/refund-claims");
    return res.data;
  },

  ajukan: async ({ registrationId, jenis, alasan, bukti }) => {
    const form = new FormData();
    form.append("registration_id", registrationId);
    form.append("jenis", jenis);
    form.append("alasan", alasan);
    if (bukti) form.append("bukti", bukti);

    const res = await api.post("/refund-claims", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  adminIndex: async (params = {}) => {
    const res = await api.get("/admin/refund-claims", { params });
    return res.data;
  },

  verify: async (id, catatan_admin = "") => {
    const res = await api.put(`/admin/refund-claims/${id}/verify`, {
      catatan_admin,
    });
    return res.data;
  },

  reject: async (id, catatan_admin) => {
    const res = await api.put(`/admin/refund-claims/${id}/reject`, {
      catatan_admin,
    });
    return res.data;
  },

  disburse: async (id, file) => {
    const form = new FormData();
    form.append("bukti_cair", file);

    // PHP tidak membaca berkas multipart pada PUT, jadi dikirim POST + _method.
    form.append("_method", "PUT");

    const res = await api.post(`/admin/refund-claims/${id}/disburse`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
};
