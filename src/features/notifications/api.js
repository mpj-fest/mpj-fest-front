import api from "@/lib/axios";

/** Lonceng notifikasi dalam aplikasi. */
export const notifikasiApi = {
  daftar: async (limit = 30) => (await api.get("/notifications", { params: { limit } })).data.data,
  tandaiDibaca: async (id = null) =>
    (await api.post("/notifications/read", id ? { id } : {})).data,
};
