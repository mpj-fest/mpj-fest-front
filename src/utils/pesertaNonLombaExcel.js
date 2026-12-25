import { buildSheet, downloadWorkbook, loadWorkbook, namaFile, TONE, wib } from "./excelExport.js";

export const labelKategori = { panitia: "Panitia", anggota: "Anggota", umum: "Umum" };
export const labelGender = { putra: "Putra", putri: "Putri", kosong: "Belum diisi" };
export const genderPeserta = (r) => {
  const nilai = String(r.jenis_kelamin || "").trim().toLowerCase();
  return nilai === "putra" || nilai === "putri" ? nilai : "kosong";
};
export const arahLabel = (arah) => ({ jemput: "Jemput", pulang: "Pulang" }[arah] || arah || "—");
export const lunas = (r) => ["settlement", "success"].includes(r.status_pembayaran);
export const hangus = (r) => ["expired", "expire"].includes(r.status_pembayaran);

const statusBayar = (r) => {
  if (lunas(r)) return "Lunas";
  if (hangus(r)) return "Hangus";
  return ({
    pending: "Menunggu Pembayaran",
    menunggu_verifikasi: "Menunggu Verifikasi",
    cancel: "Dibatalkan",
    cancelled: "Dibatalkan",
    failed: "Gagal",
  })[r.status_pembayaran] || r.status_pembayaran || "—";
};

const text = (value) => String(value ?? "");
const amount = (value) => Number(value) || 0;
const column = (header, key, width, options) => ({ header, key, width, ...options });
const rupiah = (header, key) => column(header, key, 18, { align: "right", format: '"Rp" #,##0' });
const identity = [
  column("ID Pendaftaran", "id", 15),
  column("Nama Peserta", "nama", 31),
  column("NIAM", "niam", 16),
  column("Lembaga", "lembaga", 32),
  column("Nomor Tagihan", "invoice", 28),
];
const pesertaColumns = [
  ...identity,
  column("WhatsApp", "wa", 18),
  column("Jenis Kelamin", "gender", 16),
  column("Kategori Tarif", "kategori", 16),
  column("Status Pembayaran", "status", 26, {
    tone: (value) => ({ Lunas: TONE.hijau, "Menunggu Verifikasi": TONE.kuning, Hangus: TONE.merah }[value]),
  }),
  column("Gelombang Harga", "gelombang", 20),
  rupiah("Harga Gelombang", "harga"),
  rupiah("Potongan", "potongan"),
  rupiah("Tagihan", "tagihan"),
  rupiah("Dibayar", "dibayar"),
  column("Add-on", "addons", 31),
  column("Tinjauan Bendahara", "tinjauan", 23),
];
const transportColumns = [
  ...identity,
  column("Arah", "arah", 12),
  column("Tanggal", "tanggal", 15),
  column("Jam (WIB)", "jam", 13),
  column("Titik Jemput", "titik", 30),
  column("Tujuan", "tujuan", 30),
  column("Gelombang Transport", "gelombang", 24),
  column("Kode Tiket", "kode", 20),
  column("Status Naik", "status", 17, { tone: (value) => value === "Sudah Naik" ? TONE.hijau : undefined }),
  column("Waktu Scan (WIB)", "scan", 25),
  column("Dipindai Oleh", "petugas", 24),
];

const participantIdentity = (r) => ({
  id: text(r.registration_id), nama: text(r.peserta), niam: text(r.niam),
  lembaga: text(r.lembaga), invoice: text(r.order_id),
});

const participantRow = (r) => ({
  ...participantIdentity(r),
  wa: text(r.whatsapp), gender: labelGender[genderPeserta(r)],
  kategori: labelKategori[r.tarif_kategori] || "Umum", status: statusBayar(r),
  gelombang: text(r.gelombang), harga: amount(r.harga_gelombang), potongan: amount(r.diskon),
  tagihan: amount(r.tagihan), dibayar: amount(r.nominal),
  addons: (r.addons || []).map((a) => a.nama).filter(Boolean).join(" / "),
  tinjauan: r.perlu_tinjauan ? "Perlu ditinjau" : "",
});

const transportRows = (r) => (r.transport || []).map((t) => ({
  ...participantIdentity(r),
  arah: arahLabel(t.arah), tanggal: text(t.tanggal), jam: text(t.jam),
  titik: text(t.titik_jemput),
  tujuan: text(t.tujuan || t.titik_tujuan || (t.arah === "pulang" ? t.titik_jemput : "")),
  gelombang: text(t.gelombang), kode: text(t.kode),
  status: t.sudah_naik ? "Sudah Naik" : "Belum Naik",
  scan: t.naik_at ? wib(t.naik_at) : "", petugas: text(t.naik_oleh),
}));

export async function buildPesertaNonLombaWorkbook({ eventName, participants, filters = [] }) {
  const wb = await loadWorkbook();
  const info = [`Kegiatan: ${eventName}`, ...filters];
  const transport = participants.flatMap(transportRows);
  buildSheet(wb, "Peserta", {
    title: "Daftar Peserta Non-Lomba", info: [...info, `Pendaftaran: ${participants.length}`],
    columns: pesertaColumns, rows: participants.map(participantRow),
  });
  buildSheet(wb, "Transportasi", {
    title: "Daftar Tiket Transportasi", info: [...info, `Tiket: ${transport.length}`],
    columns: transportColumns, rows: transport,
  });
  return wb;
}

export async function downloadPesertaNonLomba(options) {
  const wb = await buildPesertaNonLombaWorkbook(options);
  const suffix = namaFile(options.eventName).slice(0, 80) || options.eventId;
  await downloadWorkbook(wb, `peserta-non-lomba-${suffix}.xlsx`);
}
