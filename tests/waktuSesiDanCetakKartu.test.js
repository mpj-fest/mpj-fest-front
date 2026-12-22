import { test } from "node:test";
import assert from "node:assert/strict";

import { keIso, keTampilan, keWib } from "../src/features/super-admin/event-sessions/waktuSesi.js";
import { gayaCetak } from "../src/features/super-admin/id-cards/lib/cardLayout.js";

test("waktu ISO dari API ditampilkan sebagai WIB, bukan dipotong mentah", () => {
  // 2026-12-25T05:00Z = 12:00 WIB
  assert.equal(keWib("2026-12-25T05:00:00.000000Z"), "2026-12-25T12:00");
  assert.equal(keTampilan("2026-12-25T05:00:00.000000Z"), "2026-12-25 12:00");
  assert.equal(keTampilan(null), "Tanpa batas waktu");
});

test("waktu tanpa penanda zona dilewatkan apa adanya (data lama/uji)", () => {
  assert.equal(keWib("2026-12-13T08:00:00"), "2026-12-13T08:00");
  assert.equal(keIso("2026-12-13T08:00"), "2026-12-13T01:00:00.000Z");
});

test("waktu formulir WIB dikirim sebagai ISO UTC", () => {
  assert.equal(keIso("2026-12-25T12:00"), "2026-12-25T05:00:00.000Z");
  assert.equal(keIso(""), null);
});

test("putar balik WIB → ISO → WIB tidak menggeser jam", () => {
  const asli = "2026-12-25T12:00";
  assert.equal(keWib(keIso(asli)), asli);
});

test("gaya cetak ID Card memaksa warna latar ikut tercetak", () => {
  const css = gayaCetak({ orientation: "portrait", columns: 2 });
  assert.match(css, /print-color-adjust:\s*exact/);
  assert.match(css, /-webkit-print-color-adjust:\s*exact/);
});
