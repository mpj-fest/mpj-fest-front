/**
 * Konversi waktu sesi antara API (ISO UTC) dan formulir/layar (WIB).
 *
 * API mengirim `mulai`/`selesai` sebagai ISO UTC (mis. `2026-12-25T05:00:00.000000Z`
 * = 12:00 WIB). Kalau teks itu dipotong mentah-mentah, formulir edit dan daftar
 * sesi menampilkan 05:00 — dan ketika disimpan lagi nilainya bergeser 7 jam
 * (terlihat seperti "kembali ke setelan awal").
 */

const ZONA_WIB = 7 * 60 * 60 * 1000;

/** ISO/UTC dari API → teks `datetime-local` dalam WIB (YYYY-MM-DDTHH:mm). */
export const keWib = (nilai) => {
  if (!nilai) return "";
  const d = new Date(nilai);

  if (Number.isNaN(d.getTime())) {
    // Nilai bukan tanggal valid: tampilkan apa adanya tanpa konversi.
    return String(nilai).replace(" ", "T").slice(0, 16);
  }

  return new Date(d.getTime() + ZONA_WIB).toISOString().slice(0, 16);
};

/** Teks `datetime-local` WIB dari formulir → ISO UTC untuk dikirim ke API. */
export const keIso = (nilai) => {
  if (!nilai) return null;
  const d = new Date(`${nilai}:00+07:00`);

  return Number.isNaN(d.getTime()) ? nilai : d.toISOString();
};

/** Nilai API → teks daftar sesi, selalu dalam WIB. */
export const keTampilan = (nilai) => keWib(nilai).replace("T", " ") || "Tanpa batas waktu";
