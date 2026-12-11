// The accommodation API deliberately returns null until an actual assignment exists.
export function roomDisplay(halaqah) {
  if (!halaqah) return null;
  const room = halaqah.room;
  if (!room || typeof room !== "object" || !room.name) return null;
  return [room.name, room.location].filter(Boolean).join(" · ");
}

export function roomPendingMessage(halaqah) {
  return halaqah?.room_queue
    ? "Anda sudah check-in, tetapi kamar belum tersedia. Silakan hubungi meja pelayanan untuk penempatan."
    : "Kamar belum ditetapkan. Informasi penginapan akan tersedia setelah check-in sesi pertama.";
}
