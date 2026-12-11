export function halaqahGroups(ticket) {
  return [
    { id: "commission", label: "Grup komisi", url: ticket?.halaqah?.commission_group_url ?? null },
    { id: "participant", label: `Grup peserta ${ticket?.jenis_kelamin === "putri" ? "Putri" : "Putra"}`, url: ticket?.halaqah?.participant_group_url ?? null },
  ];
}

export function readGroupClicks(storage, registrationId) {
  try { return JSON.parse(storage.getItem(`mpj:halaqah-groups:${registrationId}`)) || {}; }
  catch { return {}; }
}

export function recordGroupClick(storage, registrationId, id, url) {
  try { storage.setItem(`mpj:halaqah-groups:${registrationId}`, JSON.stringify({ ...readGroupClicks(storage, registrationId), [id]: url })); }
  catch { /* Storage may be unavailable; the current tab can still open the link. */ }
}
