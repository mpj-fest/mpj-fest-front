import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("button labels stay on one line on phones", () => {
  const css = source("index.css");
  assert.match(css, /button,\s*\n\s*\[role="button"\]\s*\{\s*\n\s*white-space: nowrap;/);
});

test("pagination keeps its controls readable at phone width", () => {
  const page = source("components/shared/DataTablePagination.jsx");
  assert.match(page, /whitespace-nowrap text-sm text-slate-600/);
  assert.match(page, /flex flex-wrap items-center gap-2/);
  assert.match(page, /w-full text-center text-sm text-slate-600 sm:w-auto sm:text-left/);
});

test("event card badges never split into two lines", () => {
  const card = source("features/event/components/EventCard.jsx");
  assert.match(card, /flex flex-wrap items-center justify-between gap-2/);
  assert.equal((card.match(/whitespace-nowrap/g) || []).length >= 2, true);
});

test("page headers with a primary action stack on phones", () => {
  for (const path of [
    "features/super-admin/judges/pages/JudgesPage.jsx",
    "features/super-admin/admin-events/pages/AdminEventsPage.jsx",
    "features/super-admin/admin-events/pages/EditAdminEventPage.jsx",
  ]) {
    assert.match(source(path), /<PageHeader\s/, path);
  }

  // Susunan bertumpuk di HP kini ada di satu tempat: PageHeader.
  const header = source("components/shared/PageHeader.jsx");
  assert.match(header, /flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between/);
  assert.match(header, /<div className="min-w-0">/);
});

test("toggle rows give the description the flexible column", () => {
  const page = source("features/payments/pages/PaymentSettingsPage.jsx");
  assert.equal((page.match(/min-w-0 flex-1/g) || []).length >= 3, true);
});

test("voting cards keep the detail label from covering the cover placeholder", () => {
  const page = source("features/voting/pages/PublicVotingPage.jsx");
  assert.match(page, /pb-12 text-green-100\/70/);
  assert.match(page, /<span className="hidden sm:inline">Lihat detail<\/span>/);
});

test("form action rows wrap instead of squeezing their labels", () => {
  for (const path of [
    "features/super-admin/admin-events/pages/AssignEventPage.jsx",
    "features/super-admin/admin-events/pages/CreateAdminEventPage.jsx",
    "features/super-admin/judges/pages/AssignJudgePage.jsx",
    "features/admin-event/pages/EventCriteriaPage.jsx",
    "features/super-admin/audit-log/pages/AuditLogPage.jsx",
  ]) {
    assert.match(source(path), /flex-wrap items-center justify-between/, path);
  }
});
