import axiosClient from "@/lib/axios";

/** Perbarui informasi data diri (self-service) */
export const updateProfile = async (payload) => {
  const response = await axiosClient.put("/auth/profile", payload);

  return response.data;
};

/**
 * Hapus akun sendiri secara PERMANEN (peserta).
 *
 * Dipakai peserta yang salah jalur (mis. terlanjur daftar sebagai umum) agar
 * email & NIP-nya bebas dipakai mendaftar ulang. Akun dengan pembayaran lunas
 * ditolak server — panitia yang menghapus.
 */
export const deleteMyAccount = async (password) => {
  const { data } = await axiosClient.delete("/my/account", {
    data: { password },
  });

  return data;
};
