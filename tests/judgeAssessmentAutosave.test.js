import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/judge/pages/JudgeAssessmentPage.jsx", import.meta.url),
  "utf8",
);

test("form penilaian juri memakai satu kolom nilai akhir", () => {
  assert.match(page, /id="nilai-akhir"/);
  assert.match(page, /Nilai Akhir \(0–100\)/);
  // Tidak ada lagi tombol "Simpan Penilaian" manual untuk nilai total.
  assert.doesNotMatch(page, /Simpan Penilaian/);
});

test("nilai tersimpan otomatis saat keluar dari kolom isian", () => {
  assert.match(page, /onBlur=\{\(\) => simpanNilai\(\)\}/);
  assert.match(page, /\/judge\/assessment-total/);
  assert.match(page, /Tersimpan otomatis/);
});
