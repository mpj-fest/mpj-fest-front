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
  const perPage = Math.max(1, Number(params.per_page) || 50);
  const first = await axiosClient.get("/admin/vote-purchases", {
    params: { ...params, page: 1, per_page: perPage },
  });
  const payload = first.data;
  const pagination = payload?.data;
  const lastPage = Math.max(1, Number(pagination?.last_page) || 1);

  if (!Array.isArray(pagination?.data) || lastPage === 1) return payload;

  const pages = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, index) =>
      axiosClient.get("/admin/vote-purchases", {
        params: { ...params, page: index + 2, per_page: perPage },
      }),
    ),
  );
  const rows = pages.flatMap((page) => page.data?.data?.data || []);

  return {
    ...payload,
    data: {
      ...pagination,
      data: [...pagination.data, ...rows],
      current_page: 1,
      per_page: pagination.total,
      last_page: 1,
      from: pagination.total ? 1 : null,
      to: pagination.total,
    },
  };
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
  const res = await axiosClient.get("/auth/google", headerVoting());

  return res.data;
};
