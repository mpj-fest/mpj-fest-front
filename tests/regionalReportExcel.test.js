import { test } from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { buildRegionalReportWorkbook } from "../src/utils/regionalReportExcel.js";

const data = {
  namaFestival: "MPJ Fest ke-7",
  region: "",
  regions: [
    { region: "Kediri", lembaga: 2, pendaftaran: 5, lunas: 4, pendapatan: 350000 },
    { region: "(tidak diisi)", lembaga: 1, pendaftaran: 1, lunas: 0, pendapatan: 0 },
  ],
  institutions: [
    { institution_id: 1, nama: "Pondok Uji", nip: "123", kota: "Kediri", region: "Kediri", lomba: 2, lunas: 2, pendapatan: 200000, karya: 2, kegiatan: ["Lomba Film Pendek", "Halaqah"] },
  ],
};

test("ekspor regional punya lembar ringkasan dan daftar pondok", async () => {
  const wb = await buildRegionalReportWorkbook(data);
  const parsed = new ExcelJS.Workbook();
  await parsed.xlsx.load(await wb.xlsx.writeBuffer());

  assert.ok(parsed.getWorksheet("Per Regional"));
  const pondok = parsed.getWorksheet("Pesantren per Regional");
  assert.ok(pondok);

  const header = pondok.views[0].ySplit;
  const keys = pondok.getRow(header).values.slice(1);
  const row = Object.fromEntries(keys.map((k, i) => [k, pondok.getRow(header + 1).getCell(i + 1).value]));
  assert.equal(row["Pesantren"], "Pondok Uji");
  assert.equal(row["Kegiatan / Lomba"], "Lomba Film Pendek, Halaqah");
});
