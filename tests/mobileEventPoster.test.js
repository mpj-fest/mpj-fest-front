import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const poster = readFileSync(new URL("../src/features/super-admin/events/components/PosterField.jsx", import.meta.url), "utf8");
const edit = readFileSync(new URL("../src/features/super-admin/events/pages/EditEventPage.jsx", import.meta.url), "utf8");

test("poster description gets a full row above buttons on phones", () => {
  assert.match(poster, /flex flex-col.*sm:flex-row/);
  assert.match(poster, /min-w-0.*w-full/);
});

test("edit event does not spend most phone width on nested padding", () => {
  assert.match(edit, /space-y-6 p-4 sm:p-8/);
  assert.match(poster, /bg-white p-4 sm:p-6/);
});
