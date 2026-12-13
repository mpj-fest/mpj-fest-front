import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const adminPage = readFileSync(new URL("../src/features/super-admin/peserta/pages/PesertaNonLombaPage.jsx", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/app/router/routes.jsx", import.meta.url), "utf8");

test("superadmin non-lomba ticket action opens a superadmin-owned ticket route", () => {
  assert.match(adminPage, /to=\{`\$\{basis\}\/tickets\/\$\{r\.registration_id\}`\}/);
  assert.match(routes, /path: "\/super-admin"[\s\S]*?path: "tickets\/:registrationId"[\s\S]*?element: <TicketPage \/>/);
});

test("participant ticket route remains available under participant role", () => {
  assert.match(routes, /path: "\/participant"[\s\S]*?path: "tickets\/:registrationId"[\s\S]*?element: <TicketPage \/>/);
});
