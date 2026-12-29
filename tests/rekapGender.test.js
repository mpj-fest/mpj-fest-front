import test from "node:test";
import assert from "node:assert/strict";
import { barisGender, ringkasHadirSesi } from "../src/features/attendance/rekapGender.js";

test("rekap gender menghitung persen dan menyembunyikan 'belum diisi' yang kosong", () => {
  const baris = barisGender({
    putra: { pendaftar: 20, hadir: 12, persen: 60 },
    putri: { pendaftar: 0, hadir: 0, persen: null },
    belum_diisi: { pendaftar: 0, hadir: 0, persen: null },
  });
  assert.deepEqual(baris.map((b) => [b.label, b.hadir, b.pendaftar, b.persen]), [
    ["Putra", 12, 20, 60],
    ["Putri", 0, 0, null],
  ]);
  assert.equal(barisGender(undefined).length, 0);
});

test("rekap gender menampilkan 'belum diisi' bila ada peserta tanpa data", () => {
  const baris = barisGender({ putra: {}, putri: {}, belum_diisi: { pendaftar: 3, hadir: 1 } });
  assert.equal(baris.at(-1).label, "Belum diisi");
  assert.equal(baris.at(-1).persen, 33);
});

test("ringkasan sesi menyebut putra dan putri", () => {
  assert.equal(ringkasHadirSesi({ putra: { hadir: 4 }, putri: { hadir: 7 }, belum_diisi: { hadir: 0 } }), "Putra 4 · Putri 7");
  assert.equal(ringkasHadirSesi({ putra: { hadir: 1 }, putri: { hadir: 0 }, belum_diisi: { hadir: 2 } }), "Putra 1 · Putri 0 · Belum diisi 2");
});
