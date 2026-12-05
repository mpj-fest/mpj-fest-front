const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** "2026-09-01 08:00:00" / ISO -> "1 September 2026" */
export function formatTanggal(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/** Rentang tanggal "1 Agustus 2026 - 1 September 2026" */
/**
 * Tanggal ISO dari API ("2026-12-05T17:00:00.000000Z") → "2026-12-06" menurut
 * zona waktu perangkat. Jangan pakai slice(0, 10) pada string ISO: nilai itu
 * UTC, sehingga tanggal bisa tampil/mundur satu hari.
 */
export function tanggalLokalYmd(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dua = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

export function formatRangeTanggal(mulai, selesai) {
  if (!mulai) return "-";
  if (!selesai) return formatTanggal(mulai);
  return `${formatTanggal(mulai)} — ${formatTanggal(selesai)}`;
}

/** 50000 -> "Rp 50.000" */
export function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

/** Nama singkat hari ini untuk keperluan label (opsional) */
export function tahunDari(value) {
  if (!value) return new Date().getFullYear();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
}
