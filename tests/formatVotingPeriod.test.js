import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formatVotingPeriod } from "../src/features/voting/formatVotingPeriod.js";

test("voting list shows the voting window instead of event date", () => {
  assert.equal(formatVotingPeriod("2026-12-12", "2026-12-20"), "12–20 Desember 2026");
});

test("public voting card uses the configured voting dates", () => {
  const page = readFileSync(new URL("../src/features/voting/pages/PublicEventPage.jsx", import.meta.url), "utf8");
  assert.match(page, /formatVotingPeriod\(e\.voting_waktu_buka, e\.voting_waktu_tutup\)/);
  assert.doesNotMatch(page, /formatTanggal\(e\.waktu_mulai\)/);
});

test("cross-month periods remain unambiguous", () => {
  assert.equal(formatVotingPeriod("2026-12-29", "2027-01-03"), "29 Desember 2026 – 3 Januari 2027");
  assert.equal(formatVotingPeriod(null, null), null);
});
