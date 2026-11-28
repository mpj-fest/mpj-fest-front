import axiosClient from "@/lib/axios";

/**
 * Panel Super Admin — akun peserta (umum & anggota MPJ).
 *
 * `terhapus: true` menampilkan akun yang sudah di-soft delete. Akun sampah
 * tetap MENAHAN email, jadi daftar ulang dengan email sama akan ditolak
 * ("email already been taken") sampai dihapus permanen dari sini.
 */
export const getPesertaAccounts = async ({ q, statusAnggota, terhapus, page, perPage } = {}) => {
  const { data } = await axiosClient.get("/admin/peserta", {
    params: {
      ...(q ? { q } : {}),
      ...(statusAnggota && statusAnggota !== "all" ? { status_anggota: statusAnggota } : {}),
      ...(terhapus ? { terhapus: 1 } : {}),
      ...(page ? { page } : {}),
      ...(perPage ? { per_page: perPage } : {}),
    },
  });

  return data;
};

/** Hapus PERMANEN akun peserta — email & NIP bebas dipakai daftar ulang. */
export const deletePesertaAccount = async (id, { force = false } = {}) => {
  const { data } = await axiosClient.delete(`/admin/peserta/${id}`, {
    params: force ? { force: 1 } : {},
  });

  return data;
};
