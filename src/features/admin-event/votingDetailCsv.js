const ZONA = "Asia/Jakarta";

const tanggal = new Intl.DateTimeFormat("id-ID", {
  timeZone: ZONA,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const jam = new Intl.DateTimeFormat("id-ID", {
  timeZone: ZONA,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Waktu ISO → "13 Des 2026 09.12" (WIB). Kosong → "—". */
export function formatWaktu(iso) {
  if (!iso) return "—";
  const waktu = new Date(iso);
  if (Number.isNaN(waktu.getTime())) return "—";

  return `${tanggal.format(waktu)} ${jam.format(waktu).replace(/\./g, ":")}`;
}

function sel(nilai) {
  const teks = nilai === null || nilai === undefined ? "" : String(nilai);
  return /[",;\n]/.test(teks) ? `"${teks.replace(/"/g, '""')}"` : teks;
}

function tabel(header, baris) {
  const semua = [header, ...baris].map((row) => row.map(sel).join(";"));
  // BOM supaya Excel membaca UTF-8 dengan benar.
  return `\ufeff${semua.join("\r\n")}\r\n`;
}

function jenisAkun(voterType) {
  return voterType === "google" ? "Google" : "Panel";
}

export function csvKarya(karya = []) {
  return tabel(
    ["Peringkat", "Karya", "Peserta", "Pesantren", "Total suara", "Pemilih", "Suara gratis", "Suara berbayar"],
    karya.map((k) => [
      k.rank,
      k.judul_karya,
      k.peserta,
      k.pesantren,
      k.votes_count,
      k.pemilih,
      k.suara_gratis,
      k.suara_berbayar,
    ]),
  );
}

export function csvPemilih(pemilih = []) {
  return tabel(
    ["Nama", "Email", "Jenis akun", "Total suara", "Gratis", "Berbayar", "IP terakhir", "Vote terakhir", "Karya"],
    pemilih.map((p) => [
      p.nama,
      p.email,
      jenisAkun(p.voter_type),
      p.jumlah_suara,
      p.gratis,
      p.berbayar,
      p.ip_address,
      formatWaktu(p.terakhir_vote),
      (p.karya || []).map((k) => `${k.judul_karya} (${k.qty})`).join(" | "),
    ]),
  );
}

export function csvAktivitas(aktivitas = []) {
  return tabel(
    ["Waktu", "Nama", "Email", "Jenis akun", "Karya", "Jumlah suara", "Sumber", "IP"],
    aktivitas.map((a) => [
      formatWaktu(a.waktu),
      a.nama,
      a.email,
      jenisAkun(a.voter_type),
      a.judul_karya,
      a.qty,
      a.terarah ? "Berbayar terarah" : "Bebas",
      a.ip_address,
    ]),
  );
}

const TAB = {
  karya: { label: "karya", bangun: csvKarya },
  pemilih: { label: "pemilih", bangun: csvPemilih },
  aktivitas: { label: "aktivitas", bangun: csvAktivitas },
};

/** Isi CSV untuk tab aktif, lengkap dengan nama berkas. */
export function buildVotingDetailCsv(detail, tab = "karya", namaEvent = "event") {
  const pilihan = TAB[tab] || TAB.karya;
  const slug = String(namaEvent)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "event";

  return {
    filename: `detail-voting-${pilihan.label}-${slug}.csv`,
    content: pilihan.bangun(detail?.[tab] || []),
  };
}

export const TABEL_TAB = Object.keys(TAB);
