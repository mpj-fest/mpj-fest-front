/**
 * Konversi waktu antara API (ISO dengan zona) dan layar/formulir (WIB).
 *
 * API mengirim waktu sebagai ISO UTC (mis. `2026-12-25T05:00:00.000000Z`
 * = 12:00 WIB). Memotong teks itu mentah-mentah membuat formulir edit dan
 * daftar menampilkan 07:00 lebih awal — dan ketika disimpan lagi nilainya
 * bergeser 7 jam (terlihat seperti "kembali ke setelan awal").
 *
 * Nilai tanpa penanda zona (mis. `2026-12-13T08:00:00` dari data lama/uji)
 * dianggap sudah lokal dan dilewatkan apa adanya.
 */

const ZONA_WIB = 7 * 60 * 60 * 1000;

/** Apakah teks waktu membawa penanda zona (Z atau offset ±HH:MM)? */
export const adaZona = (nilai) => /(?:Z|[+-]\d{2}:?\d{2})$/i.test(String(nilai || ""));

/** ISO dari API → teks `datetime-local` dalam WIB (YYYY-MM-DDTHH:mm). */
export const keWib = (nilai) => {
  if (!nilai) return "";
  const teks = String(nilai);

  if (!adaZona(teks)) {
    // Sudah lokal/naif: jangan digeser lagi.
    return teks.replace(" ", "T").slice(0, 16);
  }

  const d = new Date(teks);
  if (Number.isNaN(d.getTime())) {
    return teks.replace(" ", "T").slice(0, 16);
  }

  return new Date(d.getTime() + ZONA_WIB).toISOString().slice(0, 16);
};

/** Teks `datetime-local` WIB dari formulir → ISO UTC untuk dikirim ke API. */
export const keIso = (nilai) => {
  if (!nilai) return null;
  if (adaZona(nilai)) return nilai;

  const d = new Date(`${nilai}:00+07:00`);

  return Number.isNaN(d.getTime()) ? nilai : d.toISOString();
};

/** Nilai API → teks daftar, selalu dalam WIB. */
export const keTampilan = (nilai) => keWib(nilai).replace("T", " ") || "Tanpa batas waktu";
