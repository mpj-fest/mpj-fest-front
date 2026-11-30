import api from "@/lib/axios";

/**
 * Unggah SATU bukti transfer untuk seluruh tagihan dalam invoice.
 * Backend menandai semua baris yang belum lunas sebagai `menunggu_verifikasi`
 * dengan berkas yang sama, jadi panitia cukup memeriksa satu bukti.
 */
export async function uploadBukti(orderId, file) {
  const form = new FormData();
  form.append("bukti", file);

  const { data } = await api.post(
    `/payments/invoice/${orderId}/proof`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } },
  );

  return data;
}
