import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { rencanaBayar } from "../src/features/payments/rencanaBayar.js";
import { tanggalWib } from "../src/lib/tanggalWib.js";
import { selCsv } from "../src/lib/selCsv.js";
import { getRoleBasePath } from "../src/utils/rolePath.js";

const sumber = (path) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

const tagihan = [
  { registration_id: 1, order_id: "A" },
  { registration_id: 2, order_id: "A" },
  { registration_id: 3, order_id: "B" },
];

test("tombol bayar hanya memproses tagihan yang dicentang", () => {
  assert.equal(rencanaBayar(tagihan, [1, 2, 3]).aksi, "semua");
  assert.deepEqual(rencanaBayar(tagihan, [1, 3]), { aksi: "gabung", ids: [1, 3] });
  assert.deepEqual(rencanaBayar(tagihan, [1]), { aksi: "pisah", ids: [1], orderId: "A" });
  assert.deepEqual(rencanaBayar(tagihan, [3]), { aksi: "buka", ids: [3], orderId: "B" });
  assert.equal(rencanaBayar(tagihan, []).aksi, "kosong");
});

test("tanggal dari server tidak mundur satu hari", () => {
  assert.equal(tanggalWib("2026-12-24T17:00:00.000000Z"), "2026-12-25");
  assert.equal(tanggalWib("2026-12-25"), "2026-12-25");
  assert.equal(tanggalWib(null), "");
});

test("sel CSV tidak bisa menjadi rumus Excel", () => {
  assert.equal(selCsv('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(selCsv("a;b"), '"a;b"');
  assert.equal(selCsv(-5), "-5");
  assert.equal(selCsv("-"), "-");
});

test("semua peran punya alamat dasar", () => {
  for (const peran of ["super_admin", "admin_event", "juri", "peserta", "sopir"]) {
    assert.match(getRoleBasePath(peran), /^\//);
  }
});

test("cache dikosongkan ketika akun berganti", () => {
  assert.match(sumber("main.jsx"), /queryClient\.clear\(\)/);
});

test("nilai juri disimpan dulu sebelum dikunci", () => {
  const page = sumber("features/judge/pages/JudgeAssessmentPage.jsx");
  assert.ok(
    page.indexOf("await simpanKriteria()") < page.indexOf("/lock`"),
    "simpanKriteria harus dipanggil sebelum permintaan kunci",
  );
});

test("tautan voting admin event memakai alamat yang terdaftar di router", () => {
  for (const nama of ["VotingDetailPage", "VotingLeaderboardPage", "VotingSetupPage"]) {
    const page = sumber(`features/admin-event/pages/${nama}.jsx`);
    assert.doesNotMatch(page, /[({]`\/events\//);
    assert.match(page, /`\/admin-event\/events\//);
  }
});
