import axiosClient from "@/lib/axios";

export const ticketApi = {
  getTicket: async (
    registrationId
  ) => {
    const response =
      await axiosClient.get(
        `/tickets/${registrationId}`
      );

    return response.data;
  },

  /** Lengkapi jenis kelamin untuk pendaftaran yang sudah ada (tanpa daftar ulang). */
  simpanJenisKelamin: async (registrationId, jenisKelamin) => {
    const response = await axiosClient.put(
      `/registrations/${registrationId}/jenis-kelamin`,
      { jenis_kelamin: jenisKelamin }
    );

    return response.data;
  },
};