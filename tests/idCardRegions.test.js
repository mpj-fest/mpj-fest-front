import { test } from "node:test";
import assert from "node:assert/strict";
import { TANPA_REGION, namaRegion, opsiRegion, saringRegion } from "../src/features/super-admin/id-cards/idCardRegions.js";

const rows = [
  { id: 1, region: "MALANG RAYA" },
  { id: 2, region: "MADURA RAYA" },
  { id: 3, region: "-" },
  { id: 4, region: null },
  { id: 5, region: " MALANG RAYA " },
];

test("ID card region options are distinct and include missing data", () => {
  assert.deepEqual(opsiRegion(rows), ["MADURA RAYA", "MALANG RAYA", TANPA_REGION]);
  assert.equal(namaRegion("-"), null);
  assert.equal(namaRegion("  "), null);
});

test("ID card list and print selection are scoped to the selected region", () => {
  assert.deepEqual(saringRegion(rows, "MALANG RAYA").map((x) => x.id), [1, 5]);
  assert.deepEqual(saringRegion(rows, TANPA_REGION).map((x) => x.id), [3, 4]);
  assert.deepEqual(saringRegion(rows, "").map((x) => x.id), [1, 2, 3, 4, 5]);
});
