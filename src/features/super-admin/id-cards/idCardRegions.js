export const TANPA_REGION = "__tanpa_region__";

export function namaRegion(region) {
  const value = String(region ?? "").trim();
  return value && value !== "-" ? value : null;
}

export function opsiRegion(rows) {
  const names = new Set();
  let adaTanpaRegion = false;
  for (const row of rows) {
    const name = namaRegion(row.region);
    if (name) names.add(name);
    else adaTanpaRegion = true;
  }
  const options = [...names].sort((a, b) => a.localeCompare(b, "id"));
  if (adaTanpaRegion) options.push(TANPA_REGION);
  return options;
}

export function saringRegion(rows, selected) {
  if (!selected) return rows;
  return rows.filter((row) => {
    const name = namaRegion(row.region);
    return selected === TANPA_REGION ? name === null : name === selected;
  });
}
