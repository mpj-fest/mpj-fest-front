import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/judge/pages/JudgeAssessmentPage.jsx", import.meta.url),
  "utf8",
);
const list = readFileSync(
  new URL("../src/features/judge/pages/JudgeSubmissionsPage.jsx", import.meta.url),
  "utf8",
);

test("form penilaian juri mengisi nilai per kriteria, bukan nilai akhir langsung", () => {
  assert.match(page, /criteria\.map\(/);
  assert.match(page, /Nilai per kriteria \(0–100\)/);
  assert.match(page, /Total Nilai/);
});

test("nilai kriteria tersimpan otomatis saat keluar dari kolom isian", () => {
  assert.match(page, /onBlur=\{\(\) => simpanKriteria\(\)\}/);
  assert.match(page, /\/judge\/assessment-criteria/);
  assert.match(page, /Tersimpan otomatis/);
  // Tidak ada tombol simpan manual.
  assert.doesNotMatch(page, /Simpan Penilaian/);
});

test("daftar karya memakai pagination server dan pencarian ke server", () => {
  assert.match(list, /per_page: PER_HALAMAN/);
  assert.match(list, /page,/);
  assert.match(list, /useJudgeSubmissions\(params\)/);
  assert.match(list, /Halaman/);
  assert.match(list, /Berikutnya/);
  assert.match(list, /Sebelumnya/);
});
