import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const statCard = readFileSync(
  new URL("../src/components/dashboard/StatCard.jsx", import.meta.url),
  "utf8"
);
const dashboard = readFileSync(
  new URL("../src/features/admin-event/pages/DashboardPage.jsx", import.meta.url),
  "utf8"
);

test("StatCard mendukung mode loading (skeleton, bukan angka 0)", () => {
  assert.match(statCard, /loading = false/);
  assert.match(statCard, /loading \?\s*\(\s*<Skeleton/);
});

test("Dashboard admin-event meneruskan status loading ke kartu statistik", () => {
  assert.match(dashboard, /isLoading: paymentsLoading/);
  assert.match(dashboard, /loading=\{paymentsLoading\}/);
  assert.match(dashboard, /loading=\{submissionsLoading\}/);
  assert.match(dashboard, /loading=\{eventsLoading\}/);
});
