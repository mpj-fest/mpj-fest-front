import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const akar = new URL("../src/", import.meta.url);
const sumber = (path) => readFileSync(new URL(path, akar), "utf8");
const semuaJsx = readdirSync(akar, { recursive: true })
  .map((p) => String(p).replaceAll("\\", "/"))
  .filter((p) => p.endsWith(".jsx"));

test("kode QR tiket tidak pernah dikirim ke layanan pembuat QR pihak ketiga", () => {
  for (const path of semuaJsx) {
    assert.doesNotMatch(sumber(path), /api\.qrserver\.com|chart\.googleapis\.com/, path);
  }
});

test("bantuan WhatsApp tidak memakai nomor cadangan karangan", () => {
  assert.doesNotMatch(sumber("components/dashboard/FloatingContact.jsx"), /62\d{8,}/);
});

test("huruf yang dideklarasikan benar-benar dimuat", () => {
  assert.match(sumber("index.css"), /Geist Variable/);
  assert.match(sumber("main.jsx"), /@fontsource-variable\/geist/);
});

test("mengubah juri tidak mewajibkan sandi baru", () => {
  const form = sumber("features/super-admin/judges/components/JudgeForm.jsx");
  assert.match(form, /required=\{!sedangUbah\}/);
});

test("kegagalan menyimpan event dan festival selalu diberitahukan", () => {
  for (const path of [
    "features/super-admin/events/pages/CreateEventPage.jsx",
    "features/super-admin/festivals/pages/CreateFestivalPage.jsx",
    "features/super-admin/festivals/pages/EditFestivalPage.jsx",
    "features/super-admin/judges/pages/AssignJudgePage.jsx",
    "features/super-admin/judges/pages/EditJudgePage.jsx",
  ]) {
    assert.match(sumber(path), /toast\.error\(/, path);
  }
});

test("htmlFor statis selalu menunjuk isian yang ada di berkas yang sama", () => {
  for (const path of semuaJsx) {
    const isi = sumber(path);
    for (const [, id] of isi.matchAll(/htmlFor="([^"]+)"/g)) {
      assert.ok(isi.includes(`id="${id}"`), `${path}: ${id}`);
    }
  }
});

test("pencarian NIP memakai jeda ketik dan membuang hasil lama saat NIP diubah", () => {
  const form = sumber("features/claim-account/components/NipSearchForm.jsx");
  const halaman = sumber("features/claim-account/pages/ClaimAccountPage.jsx");

  assert.match(form, /setTimeout\(\(\) => onSearch\(nip\), JEDA_CARI\)/);
  assert.match(form, /clearTimeout\(jeda\.current\)/);
  assert.match(halaman, /urutanIni !== urutan\.current/);
  assert.match(halaman, /onUbah=\{handleUbah\}/);
});
