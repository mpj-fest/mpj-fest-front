/**
 * Cadangan pemindaian untuk QR yang warnanya terbalik atau berkontras rendah
 * (layar peserta memakai mode gelap paksa). Decoder html5-qrcode hanya membaca
 * QR gelap di atas terang, jadi frame kamera dibalik dan kontrasnya ditarik
 * penuh lalu dibaca ulang lewat scanFile.
 *
 * `sumber` boleh <video> (kamera) atau <img>/<canvas> (dipakai di uji).
 */
export function frameTerbalik(sumber, maks = 640, balik = true) {
  const lebar = sumber.videoWidth || sumber.naturalWidth || sumber.width;
  const tinggi = sumber.videoHeight || sumber.naturalHeight || sumber.height;
  if (!lebar || !tinggi) return null;

  const sisi = Math.min(lebar, tinggi);
  const ukuran = Math.min(sisi, maks);
  const kanvas = document.createElement("canvas");
  kanvas.width = ukuran;
  kanvas.height = ukuran;
  const ctx = kanvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(sumber, (lebar - sisi) / 2, (tinggi - sisi) / 2, sisi, sisi, 0, 0, ukuran, ukuran);

  const gambar = ctx.getImageData(0, 0, ukuran, ukuran);
  const px = gambar.data;
  let min = 255;
  let max = 0;
  for (let i = 0; i < px.length; i += 4) {
    const y = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
    px[i] = y;
    if (y < min) min = y;
    if (y > max) max = y;
  }
  const rentang = Math.max(max - min, 1);
  for (let i = 0; i < px.length; i += 4) {
    const terang = ((px[i] - min) * 255) / rentang;
    const v = balik ? 255 - terang : terang;
    px[i] = v;
    px[i + 1] = v;
    px[i + 2] = v;
    px[i + 3] = 255;
  }
  ctx.putImageData(gambar, 0, 0);
  return kanvas;
}

/**
 * Baca QR dari frame yang kontrasnya ditarik penuh, dibalik (bawaan) atau tidak
 * (untuk QR normal yang pudar). Mengembalikan teks atau null.
 */
export async function pindaiTerbalik(sumber, pemindaiBerkas, balik = true) {
  const kanvas = frameTerbalik(sumber, 640, balik);
  if (!kanvas) return null;
  const blob = await new Promise((selesai) => kanvas.toBlob(selesai, "image/png"));
  if (!blob) return null;
  try {
    return await pemindaiBerkas.scanFile(new File([blob], "frame.png", { type: "image/png" }), false);
  } catch {
    return null;
  }
}
