/**
 * Kolom tanggal dari server datang sebagai waktu UTC ("2026-12-24T17:00:00Z"
 * berarti 25 Desember WIB). Memotong 10 huruf pertama memundurkan satu hari.
 */
export function tanggalWib(nilai) {
  if (!nilai) return "";
  const teks = String(nilai);
  if (/^\d{4}-\d{2}-\d{2}$/.test(teks)) return teks;

  const waktu = new Date(teks);
  if (Number.isNaN(waktu.getTime())) return teks.slice(0, 10);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(waktu);
}
