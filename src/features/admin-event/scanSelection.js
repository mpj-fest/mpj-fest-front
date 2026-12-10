export function scanSelection(events, eventId, sessionId, now = Date.now()) {
  const event = eventId
    ? events.find((item) => String(item.id) === eventId)
    : events.length === 1 ? events[0] : null;
  const sessions = event?.jenis === 'non_lomba' ? event.sessions ?? [] : [];
  const openSessions = sessions.filter(({ mulai, selesai }) =>
    (!mulai || Date.parse(mulai) <= now) && (!selesai || Date.parse(selesai) >= now),
  );
  const session = openSessions.find((item) => String(item.id) === sessionId) ?? openSessions[0] ?? null;

  return { event, sessions, openSessions, session, canScan: Boolean(event && (!sessions.length || session)) };
}
