import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/admin-event/pages/SubmissionDetailPage.jsx", import.meta.url),
  "utf8"
);
const api = readFileSync(
  new URL("../src/features/admin-event/api/submissionsApi.js", import.meta.url),
  "utf8"
);

test("halaman detail karya admin event punya tombol unduh sampul", () => {
  assert.match(page, /Unduh sampul/);
  assert.match(page, /unduhSampul/);
  assert.match(page, /downloadSubmissionCover\(/);
  assert.match(page, /createObjectURL/);
  assert.match(page, /tautan\.download = `sampul-/);
});

test("API unduh sampul memakai endpoint ber-CORS dengan respons blob", () => {
  assert.match(api, /\/admin\/submissions\/\$\{id\}\/cover\/download/);
  assert.match(api, /responseType:\s*"blob"/);
});
