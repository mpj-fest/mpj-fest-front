import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/super-admin/events/pages/TransportManifestPage.jsx", import.meta.url),
  "utf8"
);
const api = readFileSync(
  new URL("../src/features/super-admin/events/api/eventPricingApi.js", import.meta.url),
  "utf8"
);

test("manifest transport menyediakan tombol Batalkan untuk status Sudah Naik", () => {
  assert.match(page, /batalkanNaik/);
  assert.match(page, /Batalkan/);
  assert.match(page, /batalNaikTransport/);
});

test("API punya endpoint batal-naik transportasi", () => {
  assert.match(api, /panel\/master-data\/transport\/\$\{tiketId\}\/batal-naik/);
});
