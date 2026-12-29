import test from "node:test";
import assert from "node:assert/strict";
import { gayaCetak, kartuHtml, muatA4 } from "../src/features/super-admin/id-cards/lib/cardLayout.js";

const tegak = { orientation: "portrait", card_width_mm: 54, card_height_mm: 85.6 };
const mendatar = { orientation: "landscape", card_width_mm: 85.6, card_height_mm: 54 };

test("jumlah kartu per lembar A4 sama dengan susunan lembar cetak", () => {
  assert.deepEqual(muatA4({ ...tegak, columns: 3 }), { kolom: 3, kolomMaks: 3, baris: 3, perLembar: 9 });
  assert.deepEqual(muatA4({ ...mendatar, columns: 3 }), { kolom: 3, kolomMaks: 3, baris: 3, perLembar: 9 });
});

test("kolom yang tidak muat di A4 dibatasi, lembar cetak memakai angka yang sama", () => {
  const desain = { ...tegak, columns: 4 };
  assert.equal(muatA4(desain).kolom, 3);
  assert.match(gayaCetak(desain), /repeat\(3, 54mm\)/);
});

test("kartu memuat pita peran dan menyembunyikan nama festival yang sama dengan judul", () => {
  const row = { nama: "Siti", festival: "MPJ Fest 2026", barcode_value: "REG-1" };
  const peserta = kartuHtml(row, "peserta", tegak);
  assert.match(peserta, /class="kartu-peran">PESERTA</);
  assert.doesNotMatch(peserta, /kartu-subjudul/);
  assert.match(peserta, /<svg/);

  const panitia = kartuHtml({ ...row, festival: "Festival Lain" }, "panitia", { ...tegak, show_barcode: false });
  assert.match(panitia, /class="kartu-peran">PANITIA</);
  assert.match(panitia, /kartu-subjudul">Festival Lain</);
  assert.doesNotMatch(panitia, /<svg/);
});

test("isi kartu di-escape", () => {
  const html = kartuHtml({ nama: "<b>x</b>", barcode_value: "A" }, "peserta", tegak);
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
