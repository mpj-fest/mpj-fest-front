/**
 * Helper pembuat laporan XLSX (exceljs) dengan tampilan rapi.
 * exceljs di-load dinamis (hanya saat tombol unduh ditekan) agar bundle awal tidak membengkak.
 */

export const loadWorkbook = async () => {
  const mod = await import("exceljs");
  const Workbook = mod.Workbook || mod.default?.Workbook || mod.default;
  const wb = new Workbook();
  wb.creator = "MPJ Fest";
  wb.created = new Date();
  return wb;
};

const HIJAU = "FF2A7D4B";
const HIJAU_TUA = "FF1B5E20";
const HIJAU_MUDA = "FFE8F5E9";
const ABU_ZEBRA = "FFF6F8F7";
const BORDER = { style: "thin", color: { argb: "FFD0D7D3" } };
const BORDERS = { top: BORDER, left: BORDER, bottom: BORDER, right: BORDER };

const fill = (argb) => ({ type: "pattern", pattern: "solid", fgColor: { argb } });

/** Konversi indeks kolom (1-based) ke huruf Excel: 1→A, 27→AA. */
const colLetter = (n) => {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

/**
 * Tulis satu sheet: judul → info → header tabel → data → baris total.
 *
 * columns: [{ header, key, width, align, format, tone }]
 *   tone(value, row) => argb | undefined  → warna latar sel (mis. status)
 * totals : { [key]: value | { formula: "SUM" } } → baris total di bawah
 */
export const buildSheet = (wb, name, { title, info = [], columns, rows, totals, totalLabel = "TOTAL" }) => {
  const sheet = wb.addWorksheet(name, {
    views: [{ showGridLines: false }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  const lastCol = columns.length;
  columns.forEach((c, i) => {
    sheet.getColumn(i + 1).width = c.width || 14;
  });

  let r = 1;

  // Judul
  sheet.mergeCells(r, 1, r, lastCol);
  const t = sheet.getCell(r, 1);
  t.value = title;
  t.font = { bold: true, size: 16, color: { argb: HIJAU_TUA } };
  t.alignment = { vertical: "middle" };
  sheet.getRow(r).height = 30;
  r += 1;

  // Info (label: nilai) satu baris per item
  info.forEach((line) => {
    sheet.mergeCells(r, 1, r, lastCol);
    const c = sheet.getCell(r, 1);
    c.value = line;
    c.font = { size: 10, color: { argb: "FF555555" } };
    r += 1;
  });

  r += 1; // baris kosong pemisah

  // Header tabel
  const headerRowNo = r;
  const headerRow = sheet.getRow(headerRowNo);
  columns.forEach((c, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = c.header;
    cell.fill = fill(HIJAU);
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = BORDERS;
  });
  headerRow.height = 30;
  r += 1;

  // Data
  const firstData = r;
  rows.forEach((row, idx) => {
    const xr = sheet.getRow(r);
    columns.forEach((c, i) => {
      const cell = xr.getCell(i + 1);
      const value = row[c.key];
      cell.value = value === undefined ? null : value;
      cell.border = BORDERS;
      cell.alignment = {
        horizontal: c.align || "left",
        vertical: "middle",
        wrapText: c.wrap !== false,
      };
      if (c.format) cell.numFmt = c.format;
      if (idx % 2 === 1) cell.fill = fill(ABU_ZEBRA);
      const warna = c.tone?.(value, row);
      if (warna) {
        cell.fill = fill(warna);
        cell.font = { bold: true };
      }
    });
    r += 1;
  });
  const lastData = r - 1;

  // Baris total
  if (totals && rows.length > 0) {
    const tr = sheet.getRow(r);
    columns.forEach((c, i) => {
      const cell = tr.getCell(i + 1);
      cell.fill = fill(HIJAU_MUDA);
      cell.font = { bold: true, color: { argb: HIJAU_TUA } };
      cell.border = { ...BORDERS, top: { style: "medium", color: { argb: HIJAU } } };
      cell.alignment = { horizontal: c.align || "left", vertical: "middle" };
      if (c.format) cell.numFmt = c.format;

      if (i === 0) {
        cell.value = totalLabel;
        cell.alignment = { horizontal: "left", vertical: "middle" };
      }
      if (totals[c.key] === "SUM") {
        const L = colLetter(i + 1);
        cell.value = { formula: `SUM(${L}${firstData}:${L}${lastData})` };
      } else if (totals[c.key] !== undefined) {
        cell.value = totals[c.key];
      }
    });
    tr.height = 22;
  }

  // Freeze sampai header tabel + filter otomatis
  sheet.views = [{ state: "frozen", ySplit: headerRowNo, showGridLines: false }];
  if (rows.length > 0) {
    sheet.autoFilter = {
      from: { row: headerRowNo, column: 1 },
      to: { row: lastData, column: lastCol },
    };
  }

  return sheet;
};

/** Sheet berisi pasangan label–nilai (untuk ringkasan). */
export const buildKeyValueSheet = (wb, name, { title, rows }) => {
  const sheet = wb.addWorksheet(name, { views: [{ showGridLines: false }] });
  sheet.getColumn(1).width = 38;
  sheet.getColumn(2).width = 24;
  sheet.getColumn(3).width = 52;

  sheet.mergeCells(1, 1, 1, 3);
  const t = sheet.getCell(1, 1);
  t.value = title;
  t.font = { bold: true, size: 16, color: { argb: HIJAU_TUA } };
  sheet.getRow(1).height = 30;

  let r = 3;
  rows.forEach((item) => {
    if (item.section) {
      sheet.mergeCells(r, 1, r, 3);
      const c = sheet.getCell(r, 1);
      c.value = item.section;
      c.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
      c.fill = fill(HIJAU);
      c.alignment = { vertical: "middle", indent: 1 };
      sheet.getRow(r).height = 22;
    } else {
      const [a, b, c] = [sheet.getCell(r, 1), sheet.getCell(r, 2), sheet.getCell(r, 3)];
      a.value = item.label;
      b.value = item.value;
      c.value = item.note || "";
      if (item.format) b.numFmt = item.format;
      [a, b, c].forEach((x) => {
        x.border = BORDERS;
        x.alignment = { vertical: "middle", wrapText: true };
      });
      b.alignment = { horizontal: "right", vertical: "middle" };
      a.font = { bold: !!item.bold };
      b.font = { bold: true, color: { argb: item.bold ? HIJAU_TUA : "FF222222" } };
      c.font = { size: 10, color: { argb: "FF666666" } };
      if (item.bold) [a, b, c].forEach((x) => (x.fill = fill(HIJAU_MUDA)));
    }
    r += 1;
  });

  return sheet;
};

/** Tulis workbook ke file .xlsx dan picu unduhan. */
export const downloadWorkbook = async (wb, filename) => {
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const wib = (value, withTime = true) => {
  if (!value) return "-";
  // Tanggal tanpa zona waktu (mis. "2026-11-30 23:59:00") dari backend = WIB.
  const naive = typeof value === "string" && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(value);
  const d = new Date(naive ? `${value.replace(" ", "T")}+07:00` : value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
};

export const namaFile = (s) =>
  String(s || "laporan").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");

export const TONE = {
  hijau: "FFC8E6C9",
  kuning: "FFFFF3C4",
  merah: "FFFFCDD2",
  biru: "FFBBDEFB",
  abu: "FFE0E0E0",
};
