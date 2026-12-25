import api from "@/lib/axios";

/** Kritik, saran, dan bintang peserta untuk festival aktif. */
export const feedbackApi = {
  async mine() {
    const { data } = await api.get("/my/festival-feedback");
    return data;
  },

  async kirim(payload) {
    const { data } = await api.post("/my/festival-feedback", payload);
    return data;
  },
};
