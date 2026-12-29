import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { roomDisplay, roomPendingMessage } from "../src/features/halaqah/roomView.js";

const ticketSource = readFileSync(new URL("../src/features/ticket/pages/TicketPage.jsx", import.meta.url), "utf8");

test("no accommodation room is shown before an assigned room object exists", () => {
  assert.equal(roomDisplay(null), null);
  assert.equal(roomDisplay({ room: null, room_queue: true }), null);
  assert.equal(roomDisplay({ room: { id: 1, name: "A1", location: "Gedung A" } }), "A1 · Gedung A");
  assert.equal(roomDisplay({ room: { name: "A2", location: null } }), "A2");
  assert.equal(roomPendingMessage({ room_queue: true }).includes("meja pelayanan"), true);
});

test("ticket shows Halaqah form reminder above QR without hiding the QR", () => {
  // Evaluasi 2026: form yang belum diisi tidak lagi mengunci tiket (tidak ada 423).
  assert.doesNotMatch(ticketSource, /status === 423/);
  const pengingat = ticketSource.indexOf("ticket?.halaqah_required === true");
  assert.ok(pengingat > 0);
  assert.ok(pengingat < ticketSource.indexOf("grup_wa_url"));
  assert.ok(pengingat < ticketSource.indexOf("qr_code_content"));
  assert.match(ticketSource, /QR di bawah tetap bisa dipakai masuk/);
});
