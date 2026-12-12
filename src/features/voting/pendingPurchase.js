const key = (slug, voter) => `vote-qris:${slug}:${voter}`;

export function readPendingPurchase(storage, slug, voter) {
  if (!slug || !voter) return null;
  try {
    const value = JSON.parse(storage.getItem(key(slug, voter)) || "null");
    return value?.status === "pending" && value.purchase_id ? value : null;
  } catch {
    return null;
  }
}

export function savePendingPurchase(storage, slug, voter, purchase) {
  if (!slug || !voter) return;
  if (purchase?.status === "pending" && purchase.purchase_id) {
    storage.setItem(key(slug, voter), JSON.stringify(purchase));
  } else {
    storage.removeItem(key(slug, voter));
  }
}
