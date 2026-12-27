import api from "@/lib/axios";

export const getCertificateSetting = async (eventId, jenis) => {
  try {
    const response = await api.get(`/events/${eventId}/certificates/${jenis}`);

    return response.data?.data ?? null;
  } catch (error) {
    // Belum ada template (404): server tetap mengirim penanda tangan bawaan.
    if (error.response?.status === 404) {
      return error.response?.data?.data ?? null;
    }

    throw error;
  }
};

export const saveCertificateSetting = async (eventId, payload) => {
  const response = await api.post(`/events/${eventId}/certificates`, payload);

  return response.data;
};

export const uploadCertificateBackground = async (eventId, jenis, file) => {
  const form = new FormData();
  form.append("background", file);

  const { data } = await api.post(
    `/events/${eventId}/certificates/${jenis}/background`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } },
  );

  return data;
};

export const issuePanitiaCertificates = async (eventId) => {
  const response = await api.post(
    `/events/${eventId}/certificates/panitia/issue`,
  );

  return response.data;
};
