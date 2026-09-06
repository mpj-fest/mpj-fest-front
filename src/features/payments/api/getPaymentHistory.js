import api from "@/lib/axios";

export const getPaymentHistory = async (festivalId, status) => {
  const params = {};

  if (festivalId && festivalId !== "all") {
    params.festival_id = festivalId;
  }

  if (status && status !== "all") {
    params.status_pembayaran = status;
  }

  const res = await api.get(
    "/payments/history",
    {
      params,
    }
  );

  return res.data;

};