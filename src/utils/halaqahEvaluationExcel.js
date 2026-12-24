import {
  buildSheet,
  downloadWorkbook,
  loadWorkbook,
  namaFile,
  TONE,
  wib,
} from "./excelExport.js";

/**
 * Ekspor rekap Kuesioner Evaluasi Halaqah ke Excel (.xlsx).
 *
 * Dua lembar:
 *  - "Ringkasan"        : satu baris per pertanyaan (jumlah, rata-rata, distribusi)
 *  - "Jawaban Peserta"  : satu baris per peserta, satu kolom per pertanyaan
 */

const LABEL_JENIS = {
  rating: "Skala nilai",
  single: "Pilihan tunggal",
  multiple: "Kotak centang",
  short: "Jawaban pendek",
  paragraph: "Paragraf",
};

const LABEL_GENDER = { putra: "Putra", putri: "Putri" };
const genderLabel = (v) => {
  if (!v) return "—";
  const k = String(v).toLowerCase();
  return LABEL_GENDER[k] || v;
};

/** Peta id opsi → label untuk pertanyaan pilihan. */
const petaOpsi = (ringkasan = []) => {
  const map = {};
  ringkasan.forEach((item) => {
    if (Array.isArray(item.pilihan)) {
      map[item.id] = Object.fromEntries(item.pilihan.map((p) => [p.id, p.label]));
    }
  });
  return map;
};

const teksJawaban = (nilai, q, opsi) => {
  if (nilai === null || nilai === undefined || nilai === "") return "—";
  if (q.type === "rating") return Number(nilai);
  if (q.type === "single") return opsi?.[nilai] || String(nilai);
  if (q.type === "multiple") {
    const daftar = Array.isArray(nilai) ? nilai : [nilai];
    return daftar.map((v) => opsi?.[v] || String(v)).join(", ");
  }
  return String(nilai);
};

/** Rincian distribusi untuk lembar Ringkasan. */
const rincian = (item) => {
  if (item.type === "rating") {
    const d = item.distribusi || {};
    const bagian = Object.entries(d).map(([nilai, jumlah]) => `${nilai}: ${jumlah}`);
    return bagian.length ? bagian.join("  ·  ") : "—";
  }
  if (["single", "multiple"].includes(item.type)) {
    return (item.pilihan || [])
      .map((p) => `${p.label}: ${p.jumlah}`)
      .join("  ·  ") || "—";
  }
  return `${item.jumlah ?? 0} jawaban teks`;
};

export async function buildRekapEvaluasiWorkbook({ rekap, eventName }) {
  const wb = await loadWorkbook();
  const pertanyaan = rekap?.pertanyaan || [];
  const ringkasan = rekap?.ringkasan || [];
  const responden = rekap?.responden || [];
  const opsi = petaOpsi(ringkasan);

  const info = [
    `Event: ${eventName || "-"}`,
    `Form: ${rekap?.title || "Evaluasi Halaqah"}  ·  Versi: ${rekap?.form_version ?? "-"}`,
    `Total jawaban: ${rekap?.total_responses ?? responden.length}`,
    `Dicetak: ${wib(new Date())} WIB`,
  ];

  // ── Lembar 1: Ringkasan per pertanyaan ──
  buildSheet(wb, "Ringkasan", {
    title: "Rekap Kuesioner Evaluasi Halaqah",
    info,
    columns: [
      { header: "No", key: "no", width: 5, align: "center" },
      { header: "Pertanyaan", key: "label", width: 52 },
      { header: "Jenis", key: "jenis", width: 16, align: "center" },
      { header: "Jumlah Jawaban", key: "jumlah", width: 14, align: "center" },
      { header: "Rata-rata", key: "rata", width: 12, align: "center", format: "0.00" },
      { header: "Rincian / Distribusi", key: "rincian", width: 56 },
    ],
    rows: ringkasan.map((item, i) => ({
      no: i + 1,
      label: item.label,
      jenis: LABEL_JENIS[item.type] || item.type,
      jumlah: item.jumlah ?? 0,
      rata: item.type === "rating" && item.rata_rata !== null && item.rata_rata !== undefined
        ? Number(item.rata_rata)
        : "—",
      rincian: rincian(item),
    })),
  });

  // ── Lembar 2: Jawaban per peserta ──
  const kolomJawaban = pertanyaan.map((q, i) => ({
    header: q.label,
    key: `q${i}`,
    width: q.type === "paragraph" ? 44 : 26,
    align: q.type === "rating" ? "center" : "left",
  }));

  buildSheet(wb, "Jawaban Peserta", {
    title: "Jawaban Kuesioner Evaluasi Halaqah per Peserta",
    info,
    columns: [
      { header: "No", key: "no", width: 5, align: "center" },
      { header: "Nama Peserta", key: "peserta", width: 30 },
      { header: "Jenis Kelamin", key: "gender", width: 14, align: "center" },
      { header: "Waktu Kirim (WIB)", key: "dikirim", width: 20, align: "center" },
      ...kolomJawaban,
    ],
    rows: responden.map((r, i) => {
      const baris = {
        no: i + 1,
        peserta: r.peserta || "—",
        gender: genderLabel(r.jenis_kelamin),
        dikirim: wib(r.dikirim),
      };
      pertanyaan.forEach((q, qi) => {
        baris[`q${qi}`] = teksJawaban(r.answers?.[q.id], q, opsi[q.id]);
      });
      return baris;
    }),
  });

  return wb;
}

export async function downloadRekapEvaluasiXlsx({ rekap, eventName }) {
  const wb = await buildRekapEvaluasiWorkbook({ rekap, eventName });
  const suffix = namaFile(eventName || rekap?.title || "halaqah").slice(0, 60);
  await downloadWorkbook(wb, `Rekap_Evaluasi_Halaqah_${suffix}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

/** Warna status untuk dipakai bila perlu (diekspor agar konsisten). */
export const TONE_REKAP = TONE;
