import axiosClient from "@/lib/axios";

/** Baca pengaturan pembayaran manual (QRIS/rekening) */
export const getPaymentConfig = async () => {
  const response = await axiosClient.get("/payment-config");

  return response.data?.data ?? null;
};

/** Simpan pengaturan pembayaran (khusus Super Admin) */
export const savePaymentConfig = async (payload) => {
  const response = await axiosClient.post("/payment-config", payload);

  return response.data;
};

/** Verifikasi manual: accept → lunas, reject → pending (Super/Admin Event) */
export const verifyPayment = async (registrationId, action, alasan) => {
  const response = await axiosClient.post(
    `/registrations/${registrationId}/verify-payment`,
    { action, alasan },
  );

  return response.data;
};
