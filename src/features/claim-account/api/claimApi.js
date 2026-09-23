import axiosClient from "@/lib/axios";

/**
 * Klaim akun Admin Pesantren — memakai NIP (Nomor Induk Pesantren).
 * Klaim dengan NIAM sudah dihentikan (11 Sep 2026).
 */
export const claimApi = {
  checkNip: async (nip) => {
    const { data } = await axiosClient.get(`/claim/pesantren/${nip}`);
    return data;
  },

  claimPesantren: async (payload) => {
    const { data } = await axiosClient.post("/claim/pesantren", payload);
    return data;
  },
};
