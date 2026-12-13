import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  buildVotingDetailCsv,
  csvKarya,
  csvPemilih,
  formatWaktu,
} from "../src/features/admin-event/votingDetailCsv.js";

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

const detail = {
  event: { nama: "Lomba Film Pendek" },
  karya: [
    { rank: 1, judul_karya: 'Karya "A"; spesial', peserta: "Peserta A", pesantren: "Pondok A", votes_count: 12, pemilih: 5, suara_gratis: 9, suara_berbayar: 3 },
  ],
  pemilih: [
    { nama: "Pemilih A", email: "a@uji.test", voter_type: "google", jumlah_suara: 4, gratis: 1, berbayar: 3, ip_address: "10.0.0.1", terakhir_vote: "2026-12-13T02:00:00+00:00", karya: [{ id: 1, judul_karya: "Karya A", qty: 4, terarah: true }] },
  ],
  aktivitas: [
    { waktu: "2026-12-13T02:00:00+00:00", nama: "Pemilih A", email: "a@uji.test", voter_type: "google", judul_karya: "Karya A", qty: 2, terarah: true, ip_address: "10.0.0.1" },
  ],
};

test("formatWaktu renders WIB time and handles empty values", () => {
  assert.equal(formatWaktu("2026-12-13T02:00:00+00:00"), "13 Des 2026 09:00");
  assert.equal(formatWaktu(null), "—");
  assert.equal(formatWaktu("bukan tanggal"), "—");
});

test("karya CSV exposes free and paid columns with escaped values", () => {
  const csv = csvKarya(detail.karya);
  assert.match(csv, /^\ufeffPeringkat;Karya;Peserta;Pesantren;Total suara;Pemilih;Suara gratis;Suara berbayar/);
  assert.match(csv, /"Karya ""A""; spesial"/);
  assert.match(csv, /;12;5;9;3/);
});

test("pemilih CSV lists chosen works with quantities", () => {
  const csv = csvPemilih(detail.pemilih);
  assert.match(csv, /Pemilih A;a@uji\.test;Google;4;1;3;10\.0\.0\.1;13 Des 2026 09:00;Karya A \(4\)/);
});

test("buildVotingDetailCsv picks the active tab and a safe filename", () => {
  const karya = buildVotingDetailCsv(detail, "karya", detail.event.nama);
  assert.equal(karya.filename, "detail-voting-karya-lomba-film-pendek.csv");

  const aktivitas = buildVotingDetailCsv(detail, "aktivitas", detail.event.nama);
  assert.equal(aktivitas.filename, "detail-voting-aktivitas-lomba-film-pendek.csv");
  assert.match(aktivitas.content, /Berbayar terarah/);
});

test("admin detail page is routed, guarded by the API hook, and exports CSV", () => {
  const routes = source("app/router/routes.jsx");
  assert.match(routes, /:eventId\/voting-detail/);
  assert.match(routes, /VotingDetailPage/);

  const page = source("features/admin-event/pages/VotingDetailPage.jsx");
  assert.match(page, /useVotingDetail\(eventId\)/);
  assert.match(page, /buildVotingDetailCsv\(detail, tab/);
  assert.match(page, /Perlu diperiksa/);
  assert.match(page, /Suara berbayar/);
  assert.match(page, /Karya dipilih/);

  assert.match(source("features/admin-event/pages/VotingSetupPage.jsx"), /voting-detail/);
  assert.match(source("features/admin-event/pages/VotingLeaderboardPage.jsx"), /voting-detail/);
});
