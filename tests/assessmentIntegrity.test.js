import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("integrity endpoints are wired to the admin event routes", () => {
  const api = source("features/admin-event/api/eventCriteriaApi.js");
  assert.match(api, /\/admin\/events\/\$\{eventId\}\/assessment-integrity/);
  assert.match(api, /\/assessment-integrity\/repair/);
});

test("criteria page shows the assessment integrity panel", () => {
  const page = source("features/admin-event/pages/EventCriteriaPage.jsx");
  assert.match(page, /AssessmentIntegrityPanel eventId=\{eventId\}/);
});

test("panel explains both findings and only offers repair for drifting scores", () => {
  const panel = source("features/admin-event/components/AssessmentIntegrityPanel.jsx");

  assert.match(panel, /detail kurang/i);
  assert.match(panel, /nilai menyimpang/i);
  assert.match(panel, /kriteria_hilang/);
  assert.match(panel, /disabled=\{fixing \|\| !\(ringkasan\.selisih > 0\)\}/);
  assert.match(panel, /repairAssessmentIntegrity\(eventId\)/);
  assert.match(panel, /Semua penilaian lengkap/);
});

test("integrity table stays readable on phones", () => {
  const panel = source("features/admin-event/components/AssessmentIntegrityPanel.jsx");
  assert.match(panel, /overflow-x-auto/);
  assert.match(panel, /min-w-\[760px\]/);
  assert.match(panel, /whitespace-nowrap rounded-full/);
});
