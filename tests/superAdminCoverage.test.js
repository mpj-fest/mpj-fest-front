import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("super admin attendance and payment reports default to all festivals", () => {
  const attendance = read("../src/features/attendance/pages/AttendancesPage.jsx");
  const payments = read("../src/features/payments/pages/PaymentHistoryPage.jsx");
  assert.match(attendance, /user\?\.role === "super_admin"[\s\S]*?\? "all"/);
  assert.match(payments, /user\?\.role === "super_admin"[\s\S]*?\? "all"/);
});

test("admin voting purchases include every server page and consumer reads normalized rows", () => {
  const api = read("../src/api/votingApi.js");
  const hook = read("../src/features/voting/hooks/useVotePurchaseAdmin.js");
  const page = read("../src/features/payments/pages/PaymentHistoryPage.jsx");
  assert.match(api, /page: index \+ 2/);
  assert.match(api, /lastPage - 1/);
  assert.match(api, /pagination\.data, \.\.\.rows/);
  assert.match(hook, /select: \(response\) => response\?\.data\?\.data \|\| \[\]/);
  assert.match(page, /const allItems = Array\.isArray\(raw\) \? raw : raw\?\.data \?\? \[\]/);
});
