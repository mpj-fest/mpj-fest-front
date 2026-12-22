import { buildSheet, downloadWorkbook, loadWorkbook, namaFile, wib } from "./excelExport.js";

/**
 * Ekspor laporan regional MPJ Fest:
 *  - "Per Regional"          : ringkasan per regional
 *  - "Pesantren per Regional" : daftar pondok + kegiatan yang diikuti
 */
export async function buildRegionalReportWorkbook({ regions = [], institutions = [], region = "", namaFestival = "MPJ Fest" }) {
  const wb = await loadWorkbook();

  const info = [
    namaFestival ? `Festival: ${namaFestival}` : "Festival: semua",
    region ? `Filter regional: ${region}` : "Filter regional: semua",
    `Dicetak: ${wib(new Date())} WIB`,
  ];

  buildSheet(wb, "Per Regional", {
    title: "Rekap Pendaftaran per Regional",
    info,
    columns: [
      { header: "Regional", key: "region", width: 28 },
      { header: "Lembaga", key: "lembaga", width: 12, align: "center" },
      { header: "Pendaftaran", key: "pendaftaran", width: 14, align: "center" },
      { header: "Lunas", key: "lunas", width: 11, align: "center" },
      { header: "Pendapatan", key: "pendapatan", width: 18, format: '"Rp "#,##0' },
    ],
    rows: regions.map((r) => ({
      region: r.region || "(tidak diisi)",
      lembaga: r.lembaga,
      pendaftaran: r.pendaftaran,
      lunas: r.lunas,
      pendapatan: r.pendapatan,
    })),
  });

  buildSheet(wb, "Pesantren per Regional", {
    title: "Daftar Pondok per Regional",
    info,
    columns: [
      { header: "Regional", key: "region", width: 24 },
      { header: "Pesantren", key: "nama", width: 40 },
      { header: "NIP", key: "nip", width: 16, align: "center" },
      { header: "Kota", key: "kota", width: 20 },
      { header: "Lomba Diikuti", key: "lomba", width: 14, align: "center" },
      { header: "Lunas", key: "lunas", width: 10, align: "center" },
      { header: "Pendapatan", key: "pendapatan", width: 18, format: '"Rp "#,##0' },
      { header: "Karya", key: "karya", width: 10, align: "center" },
      { header: "Kegiatan / Lomba", key: "kegiatan", width: 60 },
    ],
    rows: institutions.map((r) => ({
      region: r.region || "(tidak diisi)",
      nama: r.nama || "-",
      nip: r.nip || "-",
      kota: r.kota || "-",
      lomba: r.lomba,
      lunas: r.lunas,
      pendapatan: r.pendapatan,
      karya: r.karya,
      kegiatan: (r.kegiatan || []).join(", ") || "-",
    })),
  });

  return wb;
}

export async function downloadRegionalReportXlsx({ regions = [], institutions = [], region = "", namaFestival = "MPJ Fest" }) {
  const wb = await buildRegionalReportWorkbook({ regions, institutions, region, namaFestival });
  const akhiran = region ? `_${namaFile(region)}` : "";
  await downloadWorkbook(wb, `Laporan_Regional_MPJFest${akhiran}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
