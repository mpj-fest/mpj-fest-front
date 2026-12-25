/**
 * Pemilihan event & sesi untuk halaman Scan Presensi.
 *
 * Aturan:
 *  - `sessions` = semua sesi aktif event (ditampilkan di dropdown, supaya
 *    panitia melihat Sesi 1, 2, dst. meski jendela waktunya belum tiba).
 *  - `available` = sesi yang belum berakhir (boleh dipilih manual oleh panitia).
 *  - `openSessions` = sesi yang sedang dalam jendela waktu; dipilih otomatis
 *    hanya bila tepat satu (sesi tanpa jam selalu "terbuka", jadi memilih
 *    yang pertama bisa mencatat kehadiran ke sesi yang salah).
 *  - `session` = sesi yang dipilih manual (bila masih tersedia) atau sesi
 *    yang sedang terbuka.
 */
export function scanSelection(events, eventId, sessionId, now = Date.now()) {
  const event = eventId
    ? events.find((item) => String(item.id) === eventId)
    : events.length === 1 ? events[0] : null;
  const sessions = event?.jenis === 'non_lomba' ? event.sessions ?? [] : [];
  const openSessions = sessions.filter(({ mulai, selesai }) =>
    (!mulai || Date.parse(mulai) <= now) && (!selesai || Date.parse(selesai) >= now),
  );
  const available = sessions.filter(({ selesai }) => !selesai || Date.parse(selesai) >= now);
  const session =
    available.find((item) => String(item.id) === sessionId) ??
    (openSessions.length === 1 ? openSessions[0] : null) ??
    null;

  return { event, sessions, openSessions, available, session, canScan: Boolean(event && (!sessions.length || session)) };
}

/** Label status sesi untuk dropdown presensi. */
export function labelSesi(sesi, now = Date.now()) {
  if (!sesi) return "";
  if (sesi.mulai && Date.parse(sesi.mulai) > now) return " · belum dimulai";
  if (sesi.selesai && Date.parse(sesi.selesai) < now) return " · sudah berakhir";
  return "";
}
