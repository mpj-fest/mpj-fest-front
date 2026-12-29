import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QRCode } from "react-qr-code";

/**
 * Tata letak kartu peserta/panitia.
 *
 * Satu sumber untuk pratinjau di panel Desain ID Card dan untuk hasil cetak:
 * markup (`kartuHtml`), gaya kartu (`gayaKartu`), dan gaya lembar A4
 * (`gayaCetak`). Semua ukuran dalam mm dan font ditetapkan di kartu itu
 * sendiri, jadi pratinjau tidak ikut font/aturan halaman panel.
 *
 * Susunan: kepala berwarna utama (logo + judul), badan (foto, nama, lembaga,
 * keterangan), QR kehadiran, lalu pita peran (PESERTA/PANITIA) di bawah.
 * Pita peran dibuat besar agar petugas bisa membedakan peserta dan panitia
 * dari jauh.
 *
 * QR berisi kode yang sama dengan barcode batang kartu lama, sehingga kartu
 * lama yang sudah tercetak tetap terbaca.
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

/** Ukuran kartu nama standar (ISO/IEC 7810 ID-1) per orientasi. */
export const UKURAN_STANDAR = {
  portrait: { card_width_mm: 54, card_height_mm: 85.6 },
  landscape: { card_width_mm: 85.6, card_height_mm: 54 },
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

const JARAK_MM = 6; // jarak antar kartu di lembar cetak
const MARGIN_MM = 10; // margin halaman A4

/** Area cetak A4 (mm) sesuai orientasi lembar, yang mengikuti orientasi kartu. */
function areaA4(desain) {
  return desain.orientation === "landscape"
    ? { lebar: 297 - 2 * MARGIN_MM, tinggi: 210 - 2 * MARGIN_MM }
    : { lebar: 210 - 2 * MARGIN_MM, tinggi: 297 - 2 * MARGIN_MM };
}

/**
 * Berapa kartu yang benar-benar muat di satu lembar A4.
 * Dipakai lembar cetak (kolom dibatasi agar kartu tidak terpotong) dan
 * panel desain (menampilkan angka yang sama dengan hasil cetak).
 */
export function muatA4(desainMentah) {
  const desain = desainLengkap(desainMentah);
  const lebar = Number(desain.card_width_mm) || 54;
  const tinggi = Number(desain.card_height_mm) || 85.6;
  const area = areaA4(desain);

  const kolomMaks = Math.max(1, Math.floor((area.lebar + JARAK_MM) / (lebar + JARAK_MM)));
  const kolom = Math.min(kolomMaks, Math.min(4, Math.max(1, Number(desain.columns) || 2)));
  const baris = Math.max(1, Math.floor((area.tinggi + JARAK_MM) / (tinggi + JARAK_MM)));

  return { kolom, kolomMaks: Math.min(4, kolomMaks), baris, perLembar: kolom * baris };
}

/** Alamat logo festival. Jendela cetak berupa about:blank, jadi butuh alamat penuh. */
const urlLogo = () =>
  `${typeof window !== "undefined" ? window.location.origin : ""}/logo-mpj-fest.png`;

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

/** Nama panjang mengecil supaya tetap muat dua baris. */
function kelasNama(nama) {
  const panjang = String(nama || "").trim().length;
  if (panjang > 30) return "kartu-nama kartu-nama-kecil";
  if (panjang > 20) return "kartu-nama kartu-nama-sedang";
  return "kartu-nama";
}

const blokFoto = (row, desain) => {
  if (!desain.show_photo) return "";

  const bentuk = desain.photo_shape === "square" ? "kartu-foto-persegi" : "kartu-foto-bulat";

  if (row.photo_url) {
    return `<div class="kartu-foto ${bentuk}"><img src="${esc(row.photo_url)}" alt="" /></div>`;
  }

  return `<div class="kartu-foto ${bentuk} kartu-foto-kosong">${esc(inisial(row.nama))}</div>`;
};

const blokQr = (row, desain) => {
  if (!desain.show_barcode) return "";

  const svg = qrSvg(row.barcode_value);
  if (!svg) return "";

  const label = desain.barcode_label
    ? `<p class="kartu-qr-label">${esc(desain.barcode_label)}</p>`
    : "";

  return `<div class="kartu-qr-blok"><div class="kartu-qr">${svg}</div>${label}</div>`;
};

/**
 * Satu kartu siap cetak.
 * `row` = baris dari /admin/id-cards/peserta|panitia.
 */
export function kartuHtml(row, jenis, desainMentah) {
  const desain = desainLengkap(desainMentah);
  const judul = desain.title_text || "MPJ FEST 2026";
  const peran = jenis === "panitia" ? "PANITIA" : "PESERTA";
  const melebar = desain.orientation === "landscape";

  // Nama festival hanya tampil bila berbeda dari judul (biasanya sama).
  const festival = String(row.festival || "").trim();
  const subjudul =
    festival && festival.toLowerCase() !== String(judul).trim().toLowerCase()
      ? `<p class="kartu-subjudul">${esc(festival)}</p>`
      : "";

  const keterangan = [];
  if (jenis === "panitia") {
    const tugas = [
      desain.show_divisi && row.divisi,
      desain.show_jabatan && row.jabatan,
    ].filter(Boolean);
    if (tugas.length) {
      keterangan.push(`<p class="kartu-detail">${tugas.map(esc).join(" · ")}</p>`);
    }
  }
  if (desain.show_niam && row.niam) {
    keterangan.push(`<p class="kartu-detail">NIAM ${esc(row.niam)}</p>`);
  }

  const lembaga =
    desain.show_institution && row.lembaga
      ? `<p class="kartu-lembaga">${esc(row.lembaga)}</p>`
      : "";
  const acara =
    desain.show_event && row.event ? `<p class="kartu-acara">${esc(row.event)}</p>` : "";
  const catatan = desain.custom_text
    ? `<p class="kartu-catatan">${esc(desain.custom_text)}</p>`
    : "";

  const latar = desain.background_url
    ? `background-image:url('${esc(desain.background_url)}');`
    : "";

  const teks = `
      <div class="kartu-teks">
        <p class="${kelasNama(row.nama)}">${esc(row.nama)}</p>
        ${lembaga}
        ${keterangan.join("")}
        ${acara}
        ${catatan}
      </div>`;

  return `
  <div class="kartu ${melebar ? "kartu-melebar" : "kartu-tegak"} ${desain.show_barcode ? "kartu-ber-qr" : ""}">
    <div class="kartu-kepala">
      <span class="kartu-logo"><img src="${esc(urlLogo())}" alt="" /></span>
      <div class="kartu-kepala-teks">
        <p class="kartu-judul">${esc(judul)}</p>
        ${subjudul}
      </div>
    </div>
    <div class="kartu-badan" style="${latar}">
      ${blokFoto(row, desain)}
      ${teks}
      ${blokQr(row, desain)}
    </div>
    <div class="kartu-peran">${peran}</div>
  </div>`;
}

/** Gaya satu kartu (dipakai pratinjau panel maupun halaman cetak). */
export function gayaKartu(desainMentah) {
  const desain = desainLengkap(desainMentah);
  const lebar = Number(desain.card_width_mm) || 54;
  const tinggi = Number(desain.card_height_mm) || 85.6;
  const utama = esc(desain.primary_color);
  const teks = esc(desain.text_color);

  return `
  .kartu {
    width: ${lebar}mm;
    height: ${tinggi}mm;
    box-sizing: border-box;
    border: .25mm solid #cbd5e1;
    border-radius: 3mm;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    page-break-inside: avoid;
    break-inside: avoid;
    background: ${esc(desain.secondary_color)};
    color: ${teks};
    font-family: Arial, Helvetica, sans-serif;
    line-height: 1.2;
    text-align: left;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .kartu *, .kartu *::before, .kartu *::after { box-sizing: border-box; }
  /* Line-height ditulis langsung pada <p>: aturan global panel (p { line-height: 1.7 })
     mengalahkan nilai warisan dan membuat pratinjau lebih renggang dari hasil cetak. */
  .kartu p { margin: 0; line-height: 1.2; }

  .kartu-kepala {
    display: flex; align-items: center; gap: 2mm;
    padding: 2mm 3mm; background: ${utama}; color: #fff; flex-shrink: 0;
  }
  .kartu-logo {
    width: 8.5mm; height: 8.5mm; border-radius: 1.6mm; background: #fff;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .kartu-logo img { height: 7mm; width: auto; display: block; }
  .kartu-kepala-teks { min-width: 0; }
  .kartu-judul { font-size: 8.5pt; font-weight: 700; letter-spacing: .02em; }
  .kartu-subjudul { font-size: 5.8pt; opacity: .85; margin-top: .4mm; }

  .kartu-badan {
    flex: 1; min-height: 0; overflow: hidden;
    display: flex; flex-direction: column; align-items: center;
    padding: 2.6mm 3mm 1.6mm; text-align: center;
    background-size: cover; background-position: center;
  }
  .kartu-foto {
    width: 17mm; height: 17mm; flex-shrink: 0; overflow: hidden;
    background: #e2e8f0; color: #475569;
    display: flex; align-items: center; justify-content: center;
    border: .5mm solid #fff; box-shadow: 0 0 0 .45mm ${utama};
    margin-bottom: 1.8mm;
  }
  .kartu-foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .kartu-foto-bulat { border-radius: 50%; }
  .kartu-foto-persegi { border-radius: 2mm; }
  .kartu-foto-kosong { font-size: 11pt; font-weight: 700; }

  .kartu-teks { display: flex; flex-direction: column; align-items: center; min-width: 0; width: 100%; }
  .kartu-nama {
    font-size: 10.5pt; font-weight: 700;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    overflow-wrap: anywhere;
  }
  .kartu .kartu-nama { line-height: 1.15; }
  .kartu-nama-sedang { font-size: 9.2pt; }
  .kartu-nama-kecil { font-size: 8pt; }
  .kartu-lembaga {
    margin-top: .9mm !important; font-size: 7pt; font-weight: 700; color: ${utama};
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .kartu-detail { margin-top: .6mm !important; font-size: 6.5pt; opacity: .8; }
  .kartu-acara {
    margin-top: 1.2mm !important; max-width: 100%;
    padding: .5mm 2mm; border-radius: 1mm;
    font-size: 6.2pt; font-weight: 700; color: ${utama};
    background: color-mix(in srgb, ${utama} 12%, #fff);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .kartu-catatan { margin-top: 1mm !important; font-size: 5.8pt; opacity: .75; }

  .kartu-qr-blok {
    margin-top: auto; padding-top: 1mm;
    display: flex; flex-direction: column; align-items: center; flex-shrink: 0;
  }
  /* Margin putih (quiet zone) di sekeliling QR wajib ada agar terbaca pemindai. */
  .kartu-qr { padding: 1.2mm; background: #fff; border-radius: 1mm; line-height: 0; }
  .kartu-qr svg { display: block; width: 18mm; height: 18mm; }
  .kartu-qr-label { margin-top: .6mm !important; font-size: 5.4pt; opacity: .75; }

  .kartu-peran {
    flex-shrink: 0; padding: 1.3mm 3mm; background: ${utama}; color: #fff;
    font-size: 8pt; font-weight: 700; letter-spacing: .14em; text-align: center;
  }

  /* Tegak ber-QR: foto sedikit lebih kecil agar nama dan lembaga dua baris
     tetap muat bersama QR 18 mm di 85,6 mm. */
  .kartu-tegak.kartu-ber-qr .kartu-foto { width: 15mm; height: 15mm; margin-bottom: 1.4mm; }
  .kartu-tegak.kartu-ber-qr .kartu-badan { padding-top: 2.2mm; }

  /* Tanpa QR: ruang dipakai foto yang lebih besar. */
  .kartu-tegak:not(.kartu-ber-qr) .kartu-badan { justify-content: center; }
  .kartu-tegak:not(.kartu-ber-qr) .kartu-foto { width: 24mm; height: 24mm; margin-bottom: 2.5mm; }

  /* Kartu mendatar: foto kiri, teks tengah, QR kanan. */
  .kartu-melebar .kartu-kepala { padding: 1.8mm 3mm; }
  .kartu-melebar .kartu-logo { width: 7mm; height: 7mm; }
  .kartu-melebar .kartu-logo img { height: 5.8mm; }
  .kartu-melebar .kartu-badan {
    flex-direction: row; align-items: center; gap: 2.5mm;
    padding: 2mm 3mm; text-align: left;
  }
  .kartu-melebar .kartu-foto { width: 16mm; height: 16mm; margin-bottom: 0; }
  .kartu-melebar .kartu-teks { flex: 1; align-items: flex-start; }
  .kartu-melebar .kartu-nama { font-size: 10pt; }
  .kartu-melebar .kartu-nama-sedang { font-size: 9pt; }
  .kartu-melebar .kartu-nama-kecil { font-size: 8pt; }
  .kartu-melebar .kartu-qr-blok { margin-top: 0; padding-top: 0; }
  .kartu-melebar .kartu-qr svg { width: 17mm; height: 17mm; }
  .kartu-melebar .kartu-peran { padding: 1.1mm 3mm; font-size: 7pt; }`;
}

/** Gaya halaman cetak: ukuran kertas, jumlah kolom, jarak antar kartu. */
export function gayaCetak(desainMentah) {
  const desain = desainLengkap(desainMentah);
  const lebar = Number(desain.card_width_mm) || 54;
  const { kolom } = muatA4(desain);
  const ukuranHalaman =
    desain.orientation === "landscape" ? "A4 landscape" : "A4 portrait";

  return `
  @page { size: ${ukuranHalaman}; margin: ${MARGIN_MM}mm; }
  * {
    box-sizing: border-box;
    /* Wajib: tanpa ini Chrome membuang warna latar saat cetak/simpan PDF
       sehingga kepala kartu & pita peran tampil putih. */
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(${kolom}, ${lebar}mm);
    gap: ${JARAK_MM}mm;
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
  // logo, latar kartu) selesai dimuat. Kalau dicetak lebih cepat hasilnya
  // bisa putih atau kehilangan gambar.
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
