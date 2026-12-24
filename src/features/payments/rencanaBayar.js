/**
 * Menentukan langkah saat peserta menekan tombol bayar.
 *
 * - semua  : seluruh tagihan dicentang → satu invoice untuk semuanya
 * - gabung : sebagian (2+) dicentang → invoice berisi yang dicentang saja
 * - pisah  : satu dicentang tetapi invoicenya dipakai tagihan lain
 * - buka   : satu dicentang dan invoicenya sudah berdiri sendiri
 * - kosong : tidak ada yang dicentang
 */
export function rencanaBayar(tagihan = [], dipilihIds = []) {
  const baris = tagihan.filter((row) => dipilihIds.includes(row.registration_id));
  const ids = baris.map((row) => row.registration_id);

  if (baris.length === 0) return { aksi: "kosong", ids };
  if (baris.length > 1) {
    return { aksi: baris.length === tagihan.length ? "semua" : "gabung", ids };
  }

  const { order_id: orderId } = baris[0];
  if (!orderId) return { aksi: "semua", ids };

  const dipakaiLain = tagihan.some(
    (row) => row.order_id === orderId && row.registration_id !== ids[0],
  );

  return { aksi: dipakaiLain ? "pisah" : "buka", ids, orderId };
}
