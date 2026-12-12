export function visibleContests(events) {
  return (Array.isArray(events) ? events : []).filter((event) =>
    event.voting?.is_published === true &&
    ["open", "upcoming", "closed"].includes(event.voting_status));
}

export function contestAction(event) {
  if (event.voting_status === "open") return "Vote";
  return event.voting_status === "closed" && event.voting?.tampil_hasil ? "Lihat hasil" : "Lihat detail";
}
