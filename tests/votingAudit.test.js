import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { votingRequest, shouldEndPanelSession } from "../src/features/voting/votingRequest.js";
import { visibleContests, contestAction } from "../src/features/voting/contestState.js";
import { readPendingPurchase, savePendingPurchase } from "../src/features/voting/pendingPurchase.js";
import { voteAction } from "../src/features/voting/voteAction.js";

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("public and Google requests never inherit a panel session, even without a voter token", () => {
  assert.equal(votingRequest("/auth/google"), true);
  assert.equal(votingRequest("/voting/lomba"), true);
  assert.equal(votingRequest("/public/voting/lomba/paymenku/cek"), true);
  assert.equal(votingRequest("/events/1/voting/publish"), false);
  assert.equal(shouldEndPanelSession({ url: "/auth/google" }), false);
  assert.equal(shouldEndPanelSession({ url: "/public/voting/lomba/vote" }), false);
  assert.match(source("lib/axios.js"), /!votingRequest\(config\.url\)/);
  assert.match(source("api/votingApi.js"), /"\/auth\/google", headerVoting\(\)/);
});

test("rate-limit failures show a cooldown instead of the genuine no-events empty state", () => {
  const page = source("features/voting/pages/PublicEventPage.jsx");
  const rateLimitState = page.indexOf("if (error && !activeEvents.length)");
  const genuineEmptyState = page.indexOf("if (!activeEvents.length)");
  assert.ok(rateLimitState >= 0 && rateLimitState < genuineEmptyState);
  assert.match(page, /Terlalu banyak permintaan/);
  assert.match(page, /cooldownSeconds/);
  assert.match(page, /disabled=\{loading \|\| cooldownSeconds > 0\}/);
});

test("published upcoming and closed contests remain visible, with vote only when open", () => {
  const entries = [
    { id: 1, voting_status: "open", voting: { is_published: true } },
    { id: 2, voting_status: "upcoming", voting: { is_published: true } },
    { id: 3, voting_status: "closed", voting: { is_published: true, tampil_hasil: true } },
    { id: 4, voting_status: "open", voting: { is_published: false } },
  ];
  assert.deepEqual(visibleContests(entries).map((e) => e.id), [1, 2, 3]);
  assert.deepEqual(entries.slice(0, 3).map(contestAction), ["Vote", "Lihat detail", "Lihat hasil"]);
  assert.match(source("features/voting/pages/PublicEventPage.jsx"), /visibleContests\(safeEvents\)/);
});

test("contest detail distinguishes upcoming from closed and shows its voting window", () => {
  const page = source("features/voting/pages/PublicVotingPage.jsx");
  assert.match(page, /voting_status === "upcoming" \? "Voting belum dibuka"/);
  assert.match(page, /formatVotingPeriod\(voting_waktu_buka, voting_waktu_tutup\)/);
});

test("quota exhausted without paid voting cannot submit from card or detail", () => {
  assert.deepEqual(voteAction({ open: true, loggedIn: true, remaining: 0, price: 0 }), { disabled: true, label: "Kuota voting habis" });
  assert.equal(voteAction({ open: true, loggedIn: true, remaining: 0, price: 5000 }).disabled, false);
  assert.equal(voteAction({ open: false, loggedIn: true, remaining: 1, price: 0 }).disabled, true);
  assert.match(source("features/voting/pages/PublicVotingPage.jsx"), /voteAction\(/);
  assert.match(source("features/voting/components/KaryaDetailModal.jsx"), /voteDisabled/);
});

test("pending QRIS survives modal unmount, is scoped to voter and contest, and clears after settlement", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const pending = { purchase_id: 8, status: "pending", qr_url: "https://example.com/qr" };
  savePendingPurchase(storage, "contest", "voter-a", pending);
  assert.deepEqual(readPendingPurchase(storage, "contest", "voter-a"), pending);
  assert.equal(readPendingPurchase(storage, "contest", "voter-b"), null);
  assert.equal(readPendingPurchase(storage, "another", "voter-a"), null);
  savePendingPurchase(storage, "contest", "voter-a", { ...pending, status: "settlement" });
  assert.equal(readPendingPurchase(storage, "contest", "voter-a"), null);
  assert.match(source("features/voting/components/BuyVoteModal.jsx"), /Polling otomatis berhenti/);
});

test("public card stays within a 375px viewport", () => {
  const page = source("features/voting/pages/PublicEventPage.jsx");
  assert.match(page, /min-w-0 flex-1/);
  assert.match(page, /flex-col.*sm:flex-row/);
});
