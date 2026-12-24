import axiosClient from "@/lib/axios";

/**
 * Parameter filter bersama: festival dan event/lomba.
 * Nilai "all" / kosong diabaikan supaya tidak mengirim filter kosong.
 */
const filterParams = (festivalId, eventId) => {
  const params = {};

  if (festivalId && festivalId !== "all") params.festival_id = festivalId;
  if (eventId && eventId !== "all") params.event_id = eventId;

  return params;
};

export const getSubmissions = async (festivalId, eventId) => {
  const response = await axiosClient.get("/admin/submissions", {
    params: filterParams(festivalId, eventId),
  });

  return response.data;
};

export const getSubmission = async (id, festivalId, eventId) => {
  const response = await axiosClient.get(`/admin/submissions/${id}`, {
    params: filterParams(festivalId, eventId),
  });

  return response.data;
};

export const verifySubmission = async (id) => {
  const response = await axiosClient.put(`/admin/submissions/${id}/verify`);

  return response.data;
};

/** Hapus karya (mis. karya kembar). Suara yang sudah masuk ikut dihapus. */
export const deleteSubmission = async (id) => {
  const response = await axiosClient.delete(`/admin/submissions/${id}`);

  return response.data;
};

export const rejectSubmission = async (id) => {
  const response = await axiosClient.put(`/admin/submissions/${id}/reject`);

  return response.data;
};

/**
 * Tautan karya yang dipakai di halaman voting. Dipasang manual oleh panitia,
 * bukan tautan berkas yang diunggah peserta. Kirim string kosong untuk
 * mengosongkan.
 */
export const simpanLinkVote = async (id, linkVote) => {
  const response = await axiosClient.put(`/admin/submissions/${id}/link-vote`, {
    link_vote: linkVote || "",
  });

  return response.data;
};

/** Ganti sampul karya (gambar) tanpa mengubah judul/tautan. */
export const uploadSubmissionCover = async (id, formData) => {
  const response = await axiosClient.post(`/submissions/${id}/cover`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

/** Unduh berkas sampul karya (blob, lewat endpoint API ber-CORS). */
export const downloadSubmissionCover = async (id) => {
  const response = await axiosClient.get(`/admin/submissions/${id}/cover/download`, {
    responseType: "blob",
  });

  return response;
};

/** Batalkan verifikasi → karya kembali ke antrean (pending). */
export const unverifySubmission = async (id) => {
  const response = await axiosClient.put(`/admin/submissions/${id}/unverify`);

  return response.data;
};
