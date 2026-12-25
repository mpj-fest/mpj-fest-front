import { useLayoutEffect, useRef } from "react";
import { QRCode } from "react-qr-code";

/**
 * QR tiket yang ditampilkan sebagai <img>, bukan SVG di halaman.
 *
 * Mode gelap paksa browser (Samsung Internet, Chrome "tema gelap untuk situs")
 * membalik warna elemen halaman termasuk SVG, sehingga QR menjadi abu-abu di
 * atas gelap dan gagal dipindai. Gambar tidak ikut dibalik, jadi SVG QR
 * diserialisasi menjadi data URL lalu dipasang sebagai src gambar.
 */
export default function QrGambar({ value, size = 240, className = "" }) {
  const sumber = useRef(null);
  const gambar = useRef(null);

  useLayoutEffect(() => {
    const svg = sumber.current?.querySelector("svg");
    if (!svg || !gambar.current) return;
    const xml = new XMLSerializer().serializeToString(svg);
    gambar.current.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  }, [value, size]);

  return (
    <>
      <div ref={sumber} hidden aria-hidden="true">
        <QRCode value={value} size={size} level="M" bgColor="#FFFFFF" fgColor="#000000" />
      </div>
      <img
        ref={gambar}
        alt="QR tiket masuk"
        width={size}
        height={size}
        className={`block bg-white ${className}`}
        style={{ imageRendering: "pixelated", forcedColorAdjust: "none" }}
      />
    </>
  );
}
