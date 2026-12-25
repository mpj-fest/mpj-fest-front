import api from "@/lib/axios";

/** Monitoring kritik, saran, dan bintang peserta (khusus Super Admin). */
export const feedbackAdminApi = {
  async list(params) {
    const { data } = await api.get("/admin/festival-feedbacks", { params });
    return data;
  },

  async unduh(params) {
    const res = await api.get("/admin/festival-feedbacks/export", {
      params,
      responseType: "blob",
    });
    return res.data;
  },
};
