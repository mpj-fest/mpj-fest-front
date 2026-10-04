import api from "@/lib/axios";

/** Antrean permintaan setel ulang sandi — khusus Super Admin. */
export const passwordResetApi = {
  async list(status = "") {
    const { data } = await api.get("/admin/password-reset-requests", {
      params: status ? { status } : {},
    });

    return data;
  },

  /** action: 'selesai' (server mengacak sandi baru) | 'tolak' */
  async resolve(id, payload) {
    const { data } = await api.post(`/admin/password-reset-requests/${id}/resolve`, payload);

    return data;
  },
};
