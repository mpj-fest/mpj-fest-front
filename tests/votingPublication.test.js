import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicationState } from "../src/features/admin-event/publicationState.js";

test("unsaved voting settings cannot be published", () => {
  assert.deepEqual(publicationState(null), {
    published: false,
    disabled: true,
    label: "Simpan pengaturan terlebih dahulu",
  });
});

test("voting setup offers a separate publish control backed by its endpoint", () => {
  const page = readFileSync(new URL("../src/features/admin-event/pages/VotingSetupPage.jsx", import.meta.url), "utf8");
  const api = readFileSync(new URL("../src/features/admin-event/api/votingService.js", import.meta.url), "utf8");
  assert.match(page, /publicationState\(data\?\.data, form, mutation\.isPending\)/);
  assert.match(page, /publishVotingMutation\.mutate/);
  assert.match(page, /publication\.label/);
  assert.match(api, /\/voting\/publish/);
});

test("unpublished voting can be published; published voting can be withdrawn", () => {
  assert.deepEqual(publicationState({ is_published: false }), {
    published: false,
    disabled: false,
    label: "Publikasikan Voting",
  });
  assert.deepEqual(publicationState({ is_published: true }), {
    published: true,
    disabled: false,
    label: "Tarik Publikasi",
  });
});

test("dirty settings and pending save block publication until persisted", () => {
  const saved = { waktu_buka: "2026-12-13T08:00:00", waktu_tutup: "2026-12-14T08:00:00", batas_voting: 1, harga_vote: 0, tampil_hasil: false, is_published: false };
  const edited = { ...saved, waktu_buka: "2026-12-13T09:00" };
  assert.equal(publicationState(saved, edited).disabled, true);
  assert.equal(publicationState(saved, { ...saved, waktu_buka: "2026-12-13T08:00", waktu_tutup: "2026-12-14T08:00" }).disabled, false);
  assert.equal(publicationState(saved, saved, true).disabled, true);
  assert.match(readFileSync(new URL("../src/features/admin-event/pages/VotingSetupPage.jsx", import.meta.url), "utf8"), /publicationState\(data\?\.data, form, mutation\.isPending\)/);
});
