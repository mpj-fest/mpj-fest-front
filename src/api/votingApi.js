import axiosClient from "@/lib/axios";

/**
 * Header khusus voter Google. Sesi panel (`token`) dan sesi voting
 * (`voting_token`) sengaja dipisah supaya logout voting tidak mengeluarkan
 * pengurus dari panel, dan sebaliknya.
 */
const headerVoting = () => {
  const token = localStorage.getItem("voting_token");

  return token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};
};

export const getPublicVoting = async (slug) => {
  const res = await axiosClient.get(`/voting/${slug}`, headerVoting());
  return res.data;
};

export const submitVote = async (slug, payload) => {
  const res = await axiosClient.post(
    `/public/voting/${slug}/vote`,
    payload,
    headerVoting()
  );

  return res.data;
};

/** Beli vote tambahan (unggah bukti bayar) — kuota gratis habis */
export const purchaseVotes = async (slug, formData) => {
  const res = await axiosClient.post(
    `/public/voting/${slug}/purchase`,
    formData,
    headerVoting()
  );

  return res.data;
};

/**
 * Bayar vote berbayar lewat QRIS (Paymenku). Status lunas otomatis dari
 * webhook — tidak perlu unggah bukti.
 */
export const payVoteQris = async (slug, qty = 1, submissionId = null) => {
  const res = await axiosClient.post(
    `/public/voting/${slug}/paymenku`,
    { qty, submission_id: submissionId },
    headerVoting()
  );

  return res.data;
};

export const getVotePaymentConfig = async () => {
  const res = await axiosClient.get("/public/voting/payment-config", headerVoting());
  return res.data?.data ?? null;
};

/** Cek status pembayaran QRIS vote langsung ke Paymenku. */
export const cekVoteQris = async (slug, purchaseId) => {
  const res = await axiosClient.post(
    `/public/voting/${slug}/paymenku/cek`,
    { purchase_id: purchaseId },
    headerVoting()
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

/** Admin: batalkan persetujuan pembelian vote (kuota dicabut, kembali menunggu) */
export const cancelVotePurchase = async (id) => {
  const res = await axiosClient.post(`/admin/vote-purchases/${id}/cancel`);

  return res.data;
};

/** Admin: hapus data pembelian vote */
export const deleteVotePurchase = async (id) => {
  const res = await axiosClient.delete(`/admin/vote-purchases/${id}`);

  return res.data;
};

export const getGoogleLoginUrl = async () => {
  const res = await axiosClient.get("/auth/google");

  return res.data;
};
