import api from "@/lib/axios";

/**
 * Sesi absensi acara non-lomba.
 *
 * Semua nilai sesi (nama, jendela waktu, urutan, saklar aktif) berasal dari
 * server. Frontend tidak menghitung atau menyimpan apa pun secara lokal.
 */
export const eventSessionApi = {
  daftarEventAcara: async () => {
    // `/panel/events` bisa dibuka Super Admin & Admin Event, dan hanya
    // mengembalikan event yang ditugaskan ke akun tersebut.
    const { data } = await api.get("/panel/events");

    const rows = data?.data;
    const items = Array.isArray(rows) ? rows : rows?.data || [];

    // Lomba & acara sama-sama ditampilkan: panitia tetap butuh memilih event
    // saat memindai tiket. Sesi hanya dipakai acara non-lomba.
    return items;
  },

  daftarSemuaEvent: async () => {
    const { data } = await api.get("/panel/events");
    const rows = data?.data;

    return Array.isArray(rows) ? rows : rows?.data || [];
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
