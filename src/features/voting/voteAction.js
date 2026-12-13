export function voteAction({ open, loggedIn, remaining, price }) {
  if (!open) return { disabled: true, label: "Voting Ditutup" };
  if (!loggedIn) return { disabled: true, label: "Masuk untuk vote" };
  if (Number(remaining) <= 0 && Number(price) <= 0) return { disabled: true, label: "Kuota voting habis" };
  if (Number(remaining) <= 0) return { disabled: false, label: "Beli vote" };
  return { disabled: false, label: "Vote karya ini" };
}
