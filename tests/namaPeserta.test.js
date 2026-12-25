import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { namaPeserta } from "../src/features/registration/namaPeserta.js";

test("kegiatan non-lomba menampilkan pemilik tiket, bukan PIC lain", () => {
  const reg = { event: { jenis: "non_lomba" }, peserta_nama: "Hilwa", pic: { nama: "Latifatus" }, user: { nama: "Akun Hilwa" } };
  assert.equal(namaPeserta(reg), "Hilwa");
  assert.equal(namaPeserta({ ...reg, peserta_nama: null }), "Akun Hilwa");
});

test("lomba tetap menampilkan anggota perwakilan", () => {
  assert.equal(namaPeserta({ event: { jenis: "lomba" }, peserta_nama: "Lembaga", pic: { nama: "Wakil" } }), "Wakil");
});

test("kartu grup di dasbor membuka QR rombongan di halaman tagihan", () => {
  const src = readFileSync(new URL("../src/features/participant/components/RegistrationProgress.jsx", import.meta.url), "utf8");
  assert.match(src, /\/participant\/payments\/\$\{reg\.order_id\}/);
  assert.match(src, /jumlah > 1 \? "" : namaPeserta\(reg\)/);
});
