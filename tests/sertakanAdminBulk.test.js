import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/institution/pages/LembagaPage.jsx", import.meta.url),
  "utf8"
);
const api = readFileSync(
  new URL("../src/features/registration/api/registrationApi.js", import.meta.url),
  "utf8"
);

test("pendaftaran kolektif punya centang ikut sertakan Admin Pesantren", () => {
  assert.match(page, /Sertakan saya \(Admin Pesantren\)/);
  assert.match(page, /sertakanAdmin/);
  assert.match(page, /sertakanAdmin,\s*\n\s*\}\);/);
});

test("API pendaftaran massal mengirim flag sertakan_admin", () => {
  assert.match(api, /sertakan_admin: true/);
  assert.match(api, /sertakanAdmin/);
});
