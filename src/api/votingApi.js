import axiosClient from "@/lib/axios";

export const getPublicVoting = async (slug) => {
  const res = await axiosClient.get(`/voting/${slug}`);
  return res.data;
};

export const submitVote = async (slug, payload) => {
  const res = await axiosClient.post(`/public/voting/${slug}/vote`, payload);

  return res.data;
};

/** Beli vote tambahan (unggah bukti bayar) — kuota gratis habis */
export const purchaseVotes = async (slug, formData) => {
  const res = await axiosClient.post(
    `/public/voting/${slug}/purchase`,
    formData,
  );

  return res.data;
};

/** Admin: daftar pembelian vote tambahan */
export const getAdminVotePurchases = async (params = {}) => {
  const res = await axiosClient.get("/admin/vote-purchases", { params });

  return res.data;
};

/** Admin: verifikasi pembelian vote (accept/reject) */
export const verifyVotePurchase = async (id, action) => {
  const res = await axiosClient.post(`/admin/vote-purchases/${id}/verify`, {
    action,
  });

  return res.data;
};

export const getGoogleLoginUrl = async () => {
  const res = await axiosClient.get("/auth/google");

  return res.data;
};
