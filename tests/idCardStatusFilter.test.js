import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/super-admin/id-cards/pages/IdCardPage.jsx", import.meta.url),
  "utf8"
);

test("panel ID Card peserta punya filter status pembayaran lunas/belum/semua", () => {
  assert.match(page, /Status pembayaran/);
  assert.match(page, /value="lunas"/);
  assert.match(page, /value="belum"/);
  assert.match(page, /value="semua"/);
  assert.match(page, /status: statusBayar/);
});

test("tabel ID Card peserta menampilkan kolom status lunas / belum lunas", () => {
  assert.match(page, /<th className="px-4 py-3">Status<\/th>/);
  assert.match(page, /Belum lunas/);
});
