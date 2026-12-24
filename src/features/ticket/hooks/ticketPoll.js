export function ticketPollInterval(query) {
  // Jangan polling bila server menolak tiket (423 form Halaqah belum diisi,
  // 400 belum lunas, 404 bukan milik) — sebelumnya tetap polling tiap 3 detik
  // sehingga satu tiket terkunci bisa menarik ribuan request per hari.
  const status = query.state.error?.response?.status;
  if (status === 423 || status === 400 || status === 404) return false;

  const scanned = query.state.data?.data?.is_scanned;
  return scanned === true || scanned === 1 || scanned === "1" ? false : 3000;
}
