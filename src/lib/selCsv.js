/**
 * Satu sel CSV (pemisah titik koma). Teks yang diawali =, +, -, atau @ diberi
 * tanda petik agar Excel tidak menjalankannya sebagai rumus.
 */
export function selCsv(nilai) {
  let teks = nilai === null || nilai === undefined ? "" : String(nilai);
  if (typeof nilai !== "number" && /^\s*[=+\-@\t\r]/.test(teks) && teks !== "-") {
    teks = `'${teks}`;
  }
  return /[",;\r\n]/.test(teks) ? `"${teks.replace(/"/g, '""')}"` : teks;
}
