/** Mengubah elemen <svg> di halaman menjadi data URL PNG (dipakai PDF tagihan). */
export async function svgKePng(svg, ukuran = 400) {
  if (!svg) return null;

  const salinan = svg.cloneNode(true);
  salinan.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  salinan.setAttribute("width", ukuran);
  salinan.setAttribute("height", ukuran);

  const gambar = new Image();
  gambar.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    new XMLSerializer().serializeToString(salinan),
  )}`;
  await gambar.decode();

  const kanvas = document.createElement("canvas");
  kanvas.width = ukuran;
  kanvas.height = ukuran;
  const ctx = kanvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ukuran, ukuran);
  ctx.drawImage(gambar, 0, 0, ukuran, ukuran);

  return kanvas.toDataURL("image/png");
}
