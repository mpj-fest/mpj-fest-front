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

test("ticket renders Halaqah form CTA before QR and WhatsApp sections", () => {
  assert.match(ticketSource, /status === 423 && error\?\.response\?\.data\?\.data\?\.halaqah_required === true/);
  assert.ok(ticketSource.indexOf("halaqah_required === true") < ticketSource.indexOf("grup_wa_url"));
  assert.ok(ticketSource.indexOf("halaqah_required === true") < ticketSource.indexOf("qr_code_content"));
});
