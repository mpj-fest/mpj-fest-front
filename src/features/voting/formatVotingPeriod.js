const labelTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function tanggalWib(value) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || "");
  if (!parts) return null;
  const date = new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
  return date.toISOString().slice(0, 10) === parts[0] ? date : null;
}

export function formatVotingPeriod(mulai, selesai) {
  const start = tanggalWib(mulai);
  const end = tanggalWib(selesai);
  if (!start || !end) return null;
  if (start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${start.getUTCDate()}–${labelTanggal.format(end)}`;
  }
  return `${labelTanggal.format(start)} – ${labelTanggal.format(end)}`;
}
