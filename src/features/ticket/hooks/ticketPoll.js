export function ticketPollInterval(query) {
  const scanned = query.state.data?.data?.is_scanned;
  return scanned === true || scanned === 1 || scanned === "1" ? false : 3000;
}
