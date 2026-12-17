/**
 * Aturan kesiapan form tiket dadakan sopir.
 *
 * Dipisah agar bisa diuji tanpa React. Mengembalikan daftar kekurangan
 * (untuk petunjuk di UI) dan flag `siap` untuk tombol "Terbitkan Tiket".
 */
export function pilihJadwalOtomatis(addon) {
  const hasil = {};
  (addon?.arah_list || []).forEach((arah) => {
    const daftar = (addon?.slots || {})[arah] || [];
    const tersedia = daftar.find((s) => !s.penuh);
    if (tersedia) hasil[arah] = String(tersedia.id);
  });
  return hasil;
}

export function walkinReadiness({
  eventId,
  addonId,
  arahList = [],
  slotTiket = {},
  identitas = "",
  nama = "",
}) {
  const kurang = [];
  if (!eventId) kurang.push("pilih event");
  if (!addonId) kurang.push("pilih layanan transport");
  if (arahList.some((arah) => !slotTiket[arah])) {
    kurang.push("pilih jadwal jemput/pulang");
  }
  if (!String(identitas).trim() && !String(nama).trim()) {
    kurang.push("isi email/NIAM peserta atau nama (ROMLI)");
  }
  return { kurang, siap: kurang.length === 0 };
}
