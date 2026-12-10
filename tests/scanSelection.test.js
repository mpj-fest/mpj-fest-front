import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanSelection } from '../src/features/admin-event/scanSelection.js';

const now = Date.parse('2026-12-10T03:00:00Z');
const events = [
  { id: 21, jenis: 'non_lomba', sessions: [
    { id: 1, selesai: '2026-12-10T02:59:00Z' },
    { id: 2, mulai: '2026-12-10T04:00:00Z' },
    { id: 3, mulai: '2026-12-10T02:00:00Z' },
  ] },
  { id: 22, jenis: 'lomba', sessions: [] },
];

test('requires an event and never carries a previous session to another event', () => {
  assert.equal(scanSelection(events, '', '3', now).canScan, false);
  const next = scanSelection(events, '22', '3', now);
  assert.equal(next.event.id, 22);
  assert.equal(next.session, null);
  assert.equal(next.canScan, true);
});

test('automatically selects the only event and a currently open session', () => {
  const state = scanSelection(events.slice(0, 1), '', '', now);
  assert.equal(state.event.id, 21);
  assert.equal(state.session.id, 3);
  assert.equal(state.canScan, true);
});

test('does not scan if the event requires a session but all sessions are closed', () => {
  const state = scanSelection([{ ...events[0], sessions: events[0].sessions.slice(0, 2) }], '', '1', now);
  assert.equal(state.canScan, false);
});
