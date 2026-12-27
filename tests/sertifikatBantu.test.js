import test from "node:test";
import assert from "node:assert/strict";
import { daftarPenandaTangan, ukuranNama, urlBerkas } from "../src/components/shared/sertifikatBantu.js";

test("dua penanda tangan dari server dipakai berurutan", () => {
  const hasil = daftarPenandaTangan({
    signers: [
      { name: "A", position: "Ketua Umum", signature_url: "/storage/a.png" },
      { name: "B", position: "Ketua Pelaksana", signature_url: null },
    ],
  });
  assert.deepEqual(hasil, [
    { name: "A", position: "Ketua Umum", signatureUrl: "/storage/a.png" },
    { name: "B", position: "Ketua Pelaksana", signatureUrl: null },
  ]);
});

test("server lama tanpa signers memakai kunci tunggal, kosong dibuang", () => {
  assert.deepEqual(daftarPenandaTangan({ signer_name: "A", signer_position: "J" }), [
    { name: "A", position: "J", signatureUrl: null },
  ]);
  assert.deepEqual(daftarPenandaTangan({}), []);
});

test("nama panjang mengecil", () => {
  assert.equal(ukuranNama("Siti Aminah"), 56);
  assert.equal(ukuranNama("Muhammad Abdurrahman Al Faruq"), 48);
  assert.equal(ukuranNama("x".repeat(60)), 34);
});

test("url berkas unggahan memakai alamat API, blob dibiarkan", () => {
  assert.equal(urlBerkas("https://api.test", "/storage/a.png"), "https://api.test/storage/a.png");
  assert.equal(urlBerkas("https://api.test", "blob:http://x/1"), "blob:http://x/1");
  assert.equal(urlBerkas("https://api.test", null), null);
});
