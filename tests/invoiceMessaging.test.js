import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../src/features/payments/pages/InvoicePage.jsx", import.meta.url),
  "utf8",
);

test("invoice request failures show an error distinct from missing invoices", () => {
  assert.match(source, /isError/);
  assert.match(source, /Gagal memuat tagihan/);
  assert.match(source, /Tagihan tidak ditemukan/);
});

test("expired payment instructions direct participants to reactivate", () => {
  assert.match(source, /Batas waktu pembayaran sudah lewat/);
  assert.match(source, /aktifkan kembali tagihan/i);
  assert.doesNotMatch(source, /Segera unggah bukti/);
});
