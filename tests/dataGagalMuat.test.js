import test from "node:test";
import assert from "node:assert/strict";
import { daftarGagalMuat } from "../src/utils/dataGagalMuat.js";

const q = (state, aktif = true) => ({
  state: { data: undefined, status: "error", fetchStatus: "idle", error: null, ...state },
  isActive: () => aktif,
});
const kode = (status) => ({ error: { response: { status } } });
const jumlah = (...a) => daftarGagalMuat([q(...a)]).length;

test("sinyal putus dan server bermasalah dilaporkan", () => {
  assert.equal(jumlah({ error: new Error("Network Error") }), 1);
  assert.equal(jumlah(kode(502)), 1);
  assert.equal(jumlah(kode(429)), 1);
  assert.equal(jumlah({ status: "pending", fetchStatus: "paused" }), 1);
});

test("penolakan biasa, data lama, dan halaman lain tidak dilaporkan", () => {
  for (const k of [401, 403, 404, 422, 423]) assert.equal(jumlah(kode(k)), 0);
  assert.equal(jumlah({ ...kode(500), data: [] }), 0);
  assert.equal(jumlah(kode(500), false), 0);
  assert.equal(jumlah({ status: "pending", fetchStatus: "fetching" }), 0);
});
