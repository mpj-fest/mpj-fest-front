import test from "node:test";
import assert from "node:assert/strict";
import { setImmediate } from "node:timers";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { ticketPollInterval } from "../src/features/ticket/hooks/ticketPoll.js";
import { halaqahGroups, readGroupClicks, recordGroupClick } from "../src/features/ticket/halaqahGroups.js";
import { checkOnce } from "../src/app/buildWatcher.js";
import { completedGroupLinksEnabled } from "../src/features/ticket/completedGroupLinks.js";

test("completed form loads its two group destinations without reloading while answers are pending", () => {
  assert.equal(completedGroupLinksEnabled({ completed: true }), true);
  assert.equal(completedGroupLinksEnabled({ completed: false }), false);
  assert.equal(completedGroupLinksEnabled(null), false);
});

const ticket = (is_scanned) => ({ data: { is_scanned } });
test("ticket polling stops for all scanned response representations and continues before scan", () => {
  const client = new QueryClient();
  for (const scanned of [true, 1, "1"]) {
    const query = client.getQueryCache().build(client, { queryKey: ["ticket", scanned] });
    query.setData(ticket(scanned));
    assert.equal(ticketPollInterval(query), false);
  }
  const query = client.getQueryCache().build(client, { queryKey: ["ticket", "pending"] });
  query.setData(ticket(false));
  assert.equal(ticketPollInterval(query), 3000);
  const observer = new QueryObserver(client, { queryKey: ["ticket", "pending"], queryFn: async () => ticket(false), refetchInterval: ticketPollInterval });
  assert.equal(observer.options.refetchInterval(query), 3000);
});

test("Halaqah group destinations remain separate and missing participant is not substituted", () => {
  const groups = halaqahGroups({ halaqah: { commission_group_url: "https://wa.me/commission", participant_group_url: null }, grup_wa_url: "https://wa.me/legacy", jenis_kelamin: "putri" });
  assert.equal(groups[0].url, "https://wa.me/commission");
  assert.equal(groups[1].url, null);
  assert.match(groups[1].label, /Putri/);
  assert.notEqual(groups[1].url, groups[0].url);
  const reversed = halaqahGroups({ halaqah: { commission_group_url: null, participant_group_url: "https://wa.me/participant" }, jenis_kelamin: "putra" });
  assert.equal(reversed[0].url, null);
  assert.equal(reversed[1].url, "https://wa.me/participant");
});

test("form background refetch retains successful data and never returns to initial pending loader", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let release;
  let calls = 0;
  const observer = new QueryObserver(client, { queryKey: ["halaqah-form", "42"], queryFn: () => ++calls === 1 ? Promise.resolve({ form_version: 1 }) : new Promise((resolve) => { release = resolve; }) });
  const unsubscribe = observer.subscribe(() => {});
  try {
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(observer.getCurrentResult().isPending, false);
    const refetch = observer.refetch();
    assert.equal(observer.getCurrentResult().isFetching, true);
    assert.equal(observer.getCurrentResult().isPending, false);
    assert.deepEqual(observer.getCurrentResult().data, { form_version: 1 });
    release({ form_version: 1 });
    await refetch;
  } finally { unsubscribe(); client.clear(); }
});

test("click acknowledgments persist per registration and URL, not membership claims", () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) };
  recordGroupClick(storage, "42", "commission", "https://wa.me/a");
  assert.deepEqual(readGroupClicks(storage, "42"), { commission: "https://wa.me/a" });
  assert.deepEqual(readGroupClicks(storage, "43"), {});
  assert.notEqual(readGroupClicks(storage, "42").commission, "https://wa.me/new");
});

test("build update does not reload while a Halaqah form has unsaved answers", async () => {
  const old = { document: globalThis.document, fetch: globalThis.fetch, sessionStorage: globalThis.sessionStorage, window: globalThis.window };
  let reloaded = 0;
  const storage = new Map();
  try {
    globalThis.document = { querySelector: (selector) => selector.includes('script') ? { src: '/assets/index-old.js' } : selector.includes('data-halaqah-unsaved') ? {} : null };
    globalThis.fetch = async () => ({ ok: true, text: async () => '<script type="module" src="/assets/index-new.js"></script>' });
    globalThis.sessionStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) };
    globalThis.window = { location: { reload: () => reloaded++ } };
    await checkOnce();
    assert.equal(reloaded, 0);
    assert.equal(storage.size, 0);
  } finally { Object.assign(globalThis, old); }
});
