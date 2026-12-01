import axiosClient from "@/lib/axios";

export const eventApi = {
  getAll: async (festivalId = "all") => {
    const response = await axiosClient.get("/events/public", {
      params: {
        festival_id: festivalId,
      },
    });

    return response.data;
  },

  // Detail terbuka tanpa login: dipakai tombol "Lihat Tiket" dan
  // "Lihat Detail Lomba" di landing page.
  getTerbuka: async (kunci) => {
    const response = await axiosClient.get(`/events-terbuka/${kunci}`);

    return response.data;
  },

  getDetail: async (id, festivalId = "all") => {
    const response = await axiosClient.get(`/events/public/${id}`, {
      params: { festival_id: festivalId },
    });

    return response.data;
  },
  // TAMBAHAN untuk voting
  getLeaderboard: async (eventId) => {
    const response = await axiosClient.get(`/voting/${eventId}/leaderboard`);

    return response.data;
  },
};
