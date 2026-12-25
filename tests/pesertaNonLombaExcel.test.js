import assert from "node:assert/strict";
import { test } from "node:test";
import ExcelJS from "exceljs";
import { buildPesertaNonLombaWorkbook, genderPeserta } from "../src/utils/pesertaNonLombaExcel.js";

const rows = [
  {
    registration_id: 11, peserta: "=2+2", niam: "00042", whatsapp: "08123456789",
    order_id: "INV-1", status_pembayaran: "success", gelombang: "Early Bird",
    harga_gelombang: 150000, diskon: 25000, tagihan: 125000, nominal: 125000,
    addons: [{ nama: "Bus PP" }],
    transport: [
      { arah: "jemput", titik_jemput: "Terminal", kode: "J-1", sudah_naik: true, naik_at: "2026-12-10T00:05:00Z", naik_oleh: "Panitia A" },
      { arah: "pulang", titik_jemput: "Terminal", tujuan: "Pesantren", kode: "P-1", sudah_naik: false },
    ],
  },
  { registration_id: 12, peserta: "Nur", order_id: "INV-1", status_pembayaran: "pending", tagihan: 50000 },
];

async function roundTrip(participants) {
  const wb = await buildPesertaNonLombaWorkbook({ eventName: "Kegiatan uji", participants });
  const parsed = new ExcelJS.Workbook();
  await parsed.xlsx.load(await wb.xlsx.writeBuffer());
  return parsed;
}

function readRows(sheet) {
  const header = sheet.views[0].ySplit;
  const keys = sheet.getRow(header).values.slice(1);
  return Array.from({ length: sheet.rowCount - header }, (_, i) =>
    Object.fromEntries(keys.map((key, col) => [key, sheet.getRow(header + i + 1).getCell(col + 1).value])));
}

test("Excel participant sheet keeps one registration per row and preserves cell types", async () => {
  const sheet = (await roundTrip(rows)).getWorksheet("Peserta");
  const entries = readRows(sheet);
  assert.equal(entries.length, 2);
  assert.equal(entries[0]["Nama Peserta"], "=2+2");
  assert.equal(entries[0].NIAM, "00042");
  assert.equal(entries[0].WhatsApp, "08123456789");
  assert.equal(entries[0]["Gelombang Harga"], "Early Bird");
  assert.equal(entries[0]["Harga Gelombang"], 150000);
  assert.equal(entries[0].Potongan, 25000);
  assert.equal(entries[0].Tagihan, 125000);
  assert.equal(entries[0].Dibayar, 125000);
  assert.equal(entries[0]["Status Pembayaran"], "Lunas");
  assert.equal(entries[1].Dibayar, 0);
  assert.ok(sheet.autoFilter);
});

test("transport sheet shows each direction separately without duplicating money", async () => {
  const entries = readRows((await roundTrip(rows)).getWorksheet("Transportasi"));
  assert.deepEqual(entries.map((r) => r.Arah), ["Jemput", "Pulang"]);
  assert.deepEqual(entries.map((r) => r["Kode Tiket"]), ["J-1", "P-1"]);
  assert.equal(entries[1].Tujuan, "Pesantren");
  assert.equal(entries[0]["Dipindai Oleh"], "Panitia A");
  assert.match(entries[0]["Waktu Scan (WIB)"], /07[.:]05/);
  assert.ok(!("Tagihan" in entries[0]));
  assert.equal(readRows((await roundTrip([rows[1]])).getWorksheet("Transportasi")).length, 0);
});

test("filter putra/putri memakai nilai yang sama dengan kolom Excel", async () => {
  const peserta = [
    { ...rows[1], registration_id: 21, jenis_kelamin: "putra" },
    { ...rows[1], registration_id: 22, jenis_kelamin: "putri" },
    { ...rows[1], registration_id: 23, jenis_kelamin: null },
  ];
  const putri = peserta.filter((r) => genderPeserta(r) === "putri");
  const isi = readRows((await roundTrip(putri)).getWorksheet("Peserta"));
  assert.deepEqual(isi.map((r) => [r["ID Pendaftaran"], r["Jenis Kelamin"]]), [["22", "Putri"]]);
  const semua = readRows((await roundTrip(peserta)).getWorksheet("Peserta"));
  assert.deepEqual(semua.map((r) => r["Jenis Kelamin"]), ["Putra", "Putri", "Belum diisi"]);
});
