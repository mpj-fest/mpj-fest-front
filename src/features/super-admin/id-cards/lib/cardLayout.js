import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QRCode } from "react-qr-code";

/**
 * Tata letak kartu peserta/panitia.
 *
 * Satu sumber untuk pratinjau panel dan hasil cetak: kartu tegak (potret)
 * 54 × 85,6 mm sebagai bawaan, foto peserta, dan QR kehadiran yang
 * nilainya sama dengan kode tiket, dipindai petugas di tiap sesi.
 *
 * Dulu berupa barcode batang Code 128 setinggi 8 mm: kamera HP sulit
 * membacanya, terutama di kertas biasa. QR kotak terbaca dari sudut mana pun.
 * Nilainya tidak berubah, jadi kartu lama yang sudah tercetak tetap terbaca
 * (pemindai masih menerima Code 128).
 */

export const DESAIN_BAWAAN = {
  primary_color: "#065f46",
  secondary_color: "#ffffff",
  text_color: "#0f172a",
  custom_text: "",
  title_text: "MPJ FEST 2026",
  barcode_label: "Scan kehadiran tiap sesi",
  orientation: "portrait",
  card_width_mm: 54,
  card_height_mm: 85.6,
  columns: 2,
  photo_shape: "circle",
  show_photo: true,
  show_barcode: true,
  show_niam: true,
  show_institution: true,
  show_event: true,
  show_divisi: true,
  show_jabatan: true,
};

/** Gabungkan desain tersimpan dengan nilai bawaan supaya tidak ada kolom kosong. */
export const desainLengkap = (desain) => ({ ...DESAIN_BAWAAN, ...(desain || {}) });

export const esc = (teks) =>
  String(teks ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Inisial nama untuk pengganti foto. */
export const inisial = (nama) =>
  String(nama || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0].toUpperCase())
    .join("");

/**
 * QR kehadiran sebagai string SVG, untuk disisipkan ke dokumen cetak.
 * Tingkat koreksi "Q" supaya tetap terbaca walau kertas tergores atau tinta pudar.
 */
export function qrSvg(nilai) {
  if (!nilai) return "";

  try {
    return renderToStaticMarkup(
      createElement(QRCode, {
        value: String(nilai),
        size: 256,
        level: "Q",
        bgColor: "#FFFFFF",
        fgColor: "#000000",
      }),
    );
  } catch {
    return "";
  }
}

const blokFoto = (row, desain, kelas = "") => {
  if (!desain.show_photo) return "";

  const bentuk = desain.photo_shape === "square" ? "kartu-foto-persegi" : "kartu-foto-bulat";

  if (row.photo_url) {
    return `<div class="kartu-foto ${bentuk} ${kelas}"><img src="${esc(row.photo_url)}" alt="" /></div>`;
  }

  return `<div class="kartu-foto ${bentuk} ${kelas} kartu-foto-kosong">${esc(inisial(row.nama))}</div>`;
};

const blokBarcode = (row, desain) => {
  if (!desain.show_barcode) return "";

  const svg = qrSvg(row.barcode_value);
  if (!svg) return "";

  const label = desain.barcode_label
    ? `<p class="barcode-label">${esc(desain.barcode_label)}</p>`
    : "";

  return `<div class="kartu-barcode"><div class="kartu-qr">${svg}</div>${label}</div>`;
};

/**
 * Satu kartu siap cetak.
 * `row` = baris dari /admin/id-cards/peserta|panitia.
 */
export function kartuHtml(row, jenis, desainMentah) {
  const desain = desainLengkap(desainMentah);
  const judul = desain.title_text || "MPJ FEST 2026";
  const jenisLabel = jenis === "panitia" ? "ID CARD PANITIA" : "ID CARD PESERTA";

  const baris = [];
  // Kartu mendatar terlalu pendek untuk QR di bawah: QR pindah ke sisi kanan.
  const melebar = desain.orientation === "landscape";

  if (desain.show_institution && row.lembaga) {
    baris.push(`<p class="kartu-lembaga">${esc(row.lembaga)}</p>`);
  }
  if (jenis === "panitia") {
    if (desain.show_divisi && row.divisi) {
      baris.push(`<p class="kartu-detail">${esc(row.divisi)}</p>`);
    }
    if (desain.show_jabatan && row.jabatan) {
      baris.push(`<p class="kartu-detail">${esc(row.jabatan)}</p>`);
    }
  }
  if (desain.show_niam && row.niam) {
    baris.push(`<p class="kartu-detail">NIAM ${esc(row.niam)}</p>`);
  }
  if (desain.show_event && row.event) {
    baris.push(`<p class="kartu-event">${esc(row.event)}</p>`);
  }

  const latar = desain.background_url
    ? `background-image:url('${esc(desain.background_url)}');background-size:cover;background-position:center;`
    : "";

  const catatan = desain.custom_text
    ? `<p class="kartu-catatan">${esc(desain.custom_text)}</p>`
    : "";

  return `
  <div class="kartu ${melebar ? "kartu-melebar" : ""} ${desain.show_barcode ? "kartu-ber-qr" : ""}">
    <div class="kartu-kepala" style="background:${esc(desain.primary_color)}">
      <p class="kartu-judul">${esc(judul)}</p>
      <p class="kartu-jenis">${jenisLabel}</p>
    </div>
    <div class="kartu-isi" style="${latar}color:${esc(desain.text_color)}">
      ${blokFoto(row, desain)}
      <div class="kartu-teks">
        <p class="kartu-nama">${esc(row.nama)}</p>
        ${baris.join("")}
        ${catatan}
      </div>
      ${melebar ? blokBarcode(row, desain) : ""}
    </div>
    ${melebar ? "" : blokBarcode(row, desain)}
    <div class="kartu-kaki">${esc(row.festival || "Media Pondok Jatim Fest")}</div>
  </div>`;
}

/** Gaya satu kartu (dipakai pratinjau panel maupun halaman cetak). */
export function gayaKartu(desainMentah) {
  const desain = desainLengkap(desainMentah);
  const lebar = Number(desain.card_width_mm) || 54;
  const tinggi = Number(desain.card_height_mm) || 85.6;

  return `
  .kartu {
    width: ${lebar}mm;
    height: ${tinggi}mm;
    border: 1px solid #cbd5e1;
    border-radius: 4mm;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    page-break-inside: avoid;
    background: ${esc(desain.secondary_color)};
  }
  .kartu-kepala { padding: 3mm 3mm 2.5mm; color: #fff; }
  .kartu-judul { margin: 0; font-size: 7pt; letter-spacing: 1.6px; opacity: .9; }
  .kartu-jenis { margin: 1mm 0 0; font-size: 9pt; font-weight: 800; letter-spacing: .6px; }
  .kartu-isi {
    flex: 1; min-height: 0; overflow: hidden; padding: 2.5mm 3mm;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; text-align: center;
  }
  .kartu-teks { display: flex; flex-direction: column; align-items: center; min-width: 0; }
  /* Kartu mendatar: foto di kiri, teks di kanan, tanpa menumpuk tinggi. */
  .kartu-melebar .kartu-isi {
    flex-direction: row; align-items: center; gap: 2.5mm; text-align: left;
  }
  .kartu-melebar .kartu-teks { align-items: flex-start; }
  .kartu-melebar .kartu-foto { width: 16mm; height: 16mm; margin-bottom: 0; }
  .kartu-melebar .kartu-nama { font-size: 10pt; }
  .kartu-melebar .kartu-kepala { padding: 2mm 3mm 1.5mm; }
  .kartu-melebar .kartu-judul { font-size: 6.5pt; }
  .kartu-melebar .kartu-jenis { font-size: 8pt; margin-top: .6mm; }
  .kartu-foto {
    width: 20mm; height: 20mm; margin-bottom: 2mm; overflow: hidden; background: #e2e8f0;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .kartu-foto img { width: 100%; height: 100%; object-fit: cover; }
  .kartu-foto-bulat { border-radius: 50%; }
  .kartu-foto-persegi { border-radius: 2mm; }
  .kartu-foto-kosong { font-size: 10pt; font-weight: 800; color: #64748b; }
  .kartu-nama { margin: 0 0 1.2mm; font-size: 10.5pt; font-weight: 800; line-height: 1.15; }
  .kartu-lembaga { margin: 0 0 1mm; font-size: 7.5pt; font-weight: 600; color: #334155; }
  .kartu-detail { margin: 0 0 .8mm; font-size: 7.5pt; color: #475569; }
  .kartu-event { margin: 1.5mm 0 0; font-size: 7pt; color: #64748b; }
  .kartu-catatan { margin: 1.5mm 0 0; font-size: 6.5pt; color: #64748b; }
  .kartu-barcode {
    padding: 1.5mm 3mm 1.2mm; background: #fff;
    display: flex; flex-direction: column; align-items: center; flex-shrink: 0;
  }
  /* Margin putih (quiet zone) di sekeliling QR wajib ada agar terbaca pemindai. */
  .kartu-qr { padding: 1.5mm; background: #fff; line-height: 0; }
  .kartu-qr svg { display: block; width: 20mm; height: 20mm; }
  .barcode-label { margin: .6mm 0 0; font-size: 5.5pt; color: #475569; text-align: center; }
  /* Kartu tegak ber-QR: foto & QR sedikit lebih kecil agar nama, lembaga,
     dan event tetap muat di 85,6 mm. */
  .kartu-ber-qr:not(.kartu-melebar) .kartu-foto { width: 16mm; height: 16mm; margin-bottom: 1.5mm; }
  .kartu-ber-qr:not(.kartu-melebar) .kartu-isi { padding: 2mm 3mm 1mm; }
  .kartu-ber-qr:not(.kartu-melebar) .kartu-barcode { padding: .5mm 3mm .8mm; }
  .kartu-ber-qr:not(.kartu-melebar) .kartu-qr { padding: 1mm; }
  .kartu-ber-qr:not(.kartu-melebar) .kartu-qr svg { width: 18mm; height: 18mm; }
  .kartu-melebar .kartu-teks { flex: 1; min-width: 0; }
  .kartu-melebar .kartu-barcode { padding: 0; border-radius: 1.5mm; }
  .kartu-melebar .kartu-qr svg { width: 18mm; height: 18mm; }
  .kartu-kaki {
    border-top: 1px dashed #cbd5e1; padding: 1.2mm 3mm;
    font-size: 6pt; color: #475569; text-align: right;
  }`;
}

/** Gaya halaman cetak: ukuran kertas, jumlah kolom, jarak antar kartu. */
export function gayaCetak(desainMentah) {
  const desain = desainLengkap(desainMentah);
  const lebar = Number(desain.card_width_mm) || 54;
  const kolom = Math.min(4, Math.max(1, Number(desain.columns) || 2));
  const ukuranHalaman =
    desain.orientation === "landscape" ? "A4 landscape" : "A4 portrait";

  return `
  @page { size: ${ukuranHalaman}; margin: 10mm; }
  * {
    box-sizing: border-box;
    font-family: Arial, Helvetica, sans-serif;
    /* Wajib: tanpa ini Chrome membuang warna latar saat cetak/simpan PDF
       sehingga kepala kartu & barcode tampil putih semua. */
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(${kolom}, ${lebar}mm);
    gap: 6mm;
    justify-content: center;
    align-content: start;
  }
  ${gayaKartu(desain)}`;
}

/** Buka jendela cetak berisi kartu terpilih. */
export function cetakKartu(htmlKartu, desain) {
  const jendela = window.open("", "_blank", "width=900,height=1000");

  if (!jendela) {
    return false;
  }

  jendela.document.write(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>ID Card MPJ Fest</title>
<style>${gayaCetak(desain)}</style>
</head>
<body>${htmlKartu}</body>
</html>`);

  jendela.document.close();

  // Cetak tepat satu kali, dan hanya setelah semua gambar (foto peserta,
  // latar kartu) selesai dimuat — kalau dicetak lebih cepat hasilnya bisa
  // putih / kehilangan gambar.
  let sudahCetak = false;
  const cetakSekali = () => {
    if (sudahCetak || jendela.closed) return;
    sudahCetak = true;
    jendela.focus();
    jendela.print();
  };

  const gambarSiap = Promise.all(
    Array.from(jendela.document.images).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((selesai) => {
            img.onload = img.onerror = selesai;
          }),
    ),
  );

  gambarSiap.then(() => setTimeout(cetakSekali, 200));
  // Cadangan bila ada gambar yang macet: jangan biarkan jendela diam.
  setTimeout(cetakSekali, 4000);

  return true;
}
