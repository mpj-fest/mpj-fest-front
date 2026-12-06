import api from "@/lib/axios";

/**
 * Jadwal transportasi peserta.
 *
 * Dipakai peserta yang sudah lunas tapi belum memilih jadwal: tidak perlu
 * checkout ulang, cukup pilih slot di Portal Peserta.
 */
export const transportApi = {
  ringkasan: async () => {
    const { data } = await api.get("/my-transport");
    return data;
  },

  pilih: async (registrationAddonId, slotPerArah) => {
    const { data } = await api.post(
      `/my-transport/${registrationAddonId}`,
      slotPerArah
    );
    return data;
  },
};
