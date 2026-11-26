import api from "@/lib/axios";

/**
 * Sesi absensi acara non-lomba.
 *
 * Semua nilai sesi (nama, jendela waktu, urutan, saklar aktif) berasal dari
 * server. Frontend tidak menghitung atau menyimpan apa pun secara lokal.
 */
export const eventSessionApi = {
  daftarEventAcara: async () => {
    const { data } = await api.get("/events", {
      // `penugasan` membatasi daftar ke acara yang ditugaskan ke panitia ini.
      params: { jenis: "non_lomba", per_page: 200, penugasan: 1 },
    });

    const rows = data?.data;
    const items = Array.isArray(rows) ? rows : rows?.data || [];

    return items.filter((event) => event.jenis !== "lomba");
  },

  daftar: async (eventId) => {
    const { data } = await api.get("/event-sessions", {
      params: { event_id: eventId },
    });

    return data;
  },

  buat: async (payload) => {
    const { data } = await api.post("/event-sessions", payload);

    return data;
  },

  ubah: async (id, payload) => {
    const { data } = await api.put(`/event-sessions/${id}`, payload);

    return data;
  },

  hapus: async (id) => {
    const { data } = await api.delete(`/event-sessions/${id}`);

    return data;
  },

  urutkan: async (eventId, ids) => {
    const { data } = await api.post("/event-sessions/reorder", {
      event_id: eventId,
      ids,
    });

    return data;
  },
};
