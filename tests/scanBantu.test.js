import test from "node:test";
import assert from "node:assert/strict";
import { pesanGalatScan, kodeBaru, pesanKamera } from "../src/features/admin-event/scanBantu.js";

test("pesan server dipakai apa adanya", () => {
  assert.equal(pesanGalatScan({ response: { status: 403, data: { message: "Tiket sudah pernah digunakan." } } }), "Tiket sudah pernah digunakan.");
});

test("tanpa respons berarti koneksi putus, timeout dibedakan", () => {
  assert.match(pesanGalatScan({ message: "Network Error" }), /Koneksi ke server terputus/);
  assert.match(pesanGalatScan({ code: "ECONNABORTED" }), /terlalu lama/);
  assert.match(pesanGalatScan({ response: { status: 500, data: {} } }), /kode 500/);
});

test("kode yang sama dalam 5 detik diabaikan, kode lain langsung diproses", () => {
  const terakhir = { teks: "REG-1-ABCD", waktu: 1000 };
  assert.equal(kodeBaru(null, "REG-1-ABCD", 1000), true);
  assert.equal(kodeBaru(terakhir, "REG-1-ABCD", 4000), false);
  assert.equal(kodeBaru(terakhir, "REG-2-ABCD", 4000), true);
  assert.equal(kodeBaru(terakhir, "REG-1-ABCD", 6001), true);
});

test("pesan kamera sesuai penyebab", () => {
  assert.match(pesanKamera({ name: "NotAllowedError" }), /Izin kamera ditolak/);
  assert.match(pesanKamera("NotReadableError: Could not start video source"), /dipakai aplikasi lain/);
  assert.match(pesanKamera({ name: "NotFoundError" }), /tidak ditemukan/);
  assert.match(pesanKamera(new Error("lain")), /Coba lagi/);
});
