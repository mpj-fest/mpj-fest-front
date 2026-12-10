export function labelTitikTransport(arah) {
  return arah === "pulang" ? "Tujuan pulang" : "Titik jemput";
}

export function namaTitikTransport(slot) {
  return slot?.tujuan || slot?.titik_nama || slot?.titik_jemput || "—";
}
