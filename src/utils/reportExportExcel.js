import {
  loadWorkbook,
  buildSheet,
  buildKeyValueSheet,
  downloadWorkbook,
  wib,
  namaFile,
  TONE,
} from "./excelExport";

/**
 * Sanitasi nama sheet Excel:
 * - Maksimal 31 karakter
 * - Karakter terlarang: : \ / ? * [ ]
 * - Hindari duplikasi jika ada event bernama mirip
 */
export const sanitizeSheetName = (nama, fallback = "Sheet", usedNames = new Set()) => {
  let clean = String(nama || fallback)
    .replace(/[:\\/?*[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 31);

  if (!clean) clean = fallback.slice(0, 31);

  let candidate = clean;
  let counter = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    const suffix = ` (${counter})`;
    candidate = clean.slice(0, 31 - suffix.length) + suffix;
    counter += 1;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
};

/**
 * Buat satu sheet daftar peserta untuk satu event ke dalam workbook.
 */
export const appendPesertaSheet = (wb, { event, peserta, sheetName, dibuatOleh }) => {
  const lomba = event.jenis === "lomba";

  const rows = peserta.flatMap((p, i) => {
    const daftarKarya = Array.isArray(p.karya) && p.karya.length
      ? p.karya
      : (p.karya_judul ? [{
          judul_karya: p.karya_judul,
          status: p.karya_status,
          karya_link: p.karya_link,
          karya_kirim: p.karya_dikirim,
          jumlah_juri: p.jumlah_juri,
          nilai_rata: p.nilai_rata,
        }] : [null]);

    return daftarKarya.map((k) => ({
      no: i + 1,
      order: p.order_id || "-",
      daftar: wib(p.tanggal_daftar),
      nama: p.peserta || "-",
      gender: p.jenis_kelamin ? String(p.jenis_kelamin).charAt(0).toUpperCase() + String(p.jenis_kelamin).slice(1) : "-",
      niam: p.niam || "-",
      jabatan: p.jabatan || "-",
      jalur: p.jalur || "-",
      lembaga: p.lembaga || "-",
      nip: p.nip || "-",
      kota: p.kota || "-",
      kecamatan: p.kecamatan || "-",
      region: p.region || "-",
      wa: p.whatsapp || "-",
      email: p.email || "-",
      pic: p.pic_nama || "-",
      pic_wa: p.pic_whatsapp || "-",
      bayar: LABEL_BAYAR[p.status_pembayaran] || p.status_pembayaran || "-",
      gelombang: p.gelombang || "-",
      harga_gelombang: p.harga_gelombang || 0,
      potongan: p.diskon || 0,
      tagihan: p.tagihan || 0,
      dibayar: p.nominal || 0,
      bukti: p.bukti_transfer ? "Ada" : "-",
      hadir: p.hadir ? "Hadir" : "Belum",
      waktu_hadir: p.hadir ? wib(p.scanned_at) : "-",
      sertifikat: p.nomor_sertifikat || "-",
      karya: k?.judul_karya || "-",
      karya_status: k?.status ? LABEL_KARYA[k.status] || k.status : "-",
      karya_link: k?.karya_link || "-",
      karya_kirim: wib(k?.karya_kirim),
      juri: k?.jumlah_juri ?? 0,
      nilai: k?.nilai_rata ?? "-",
    }));
  });

  const kolomDasar = [
    { header: "No", key: "no", width: 5, align: "center" },
    { header: "Order ID", key: "order", width: 22 },
    { header: "Tgl Daftar", key: "daftar", width: 18, align: "center" },
    { header: "Nama Peserta", key: "nama", width: 28 },
    { header: "Jenis Kelamin", key: "gender", width: 14, align: "center" },
    { header: "NIAM", key: "niam", width: 14, align: "center" },
    { header: "Jabatan", key: "jabatan", width: 16 },
    { header: "Jalur", key: "jalur", width: 14, align: "center" },
    { header: "Lembaga / Pesantren", key: "lembaga", width: 32 },
    { header: "NIP Lembaga", key: "nip", width: 12, align: "center" },
    { header: "Kota / Kab.", key: "kota", width: 20 },
    { header: "Kecamatan", key: "kecamatan", width: 16 },
    { header: "Region", key: "region", width: 16 },
    { header: "WhatsApp", key: "wa", width: 16, align: "center" },
    { header: "Email", key: "email", width: 28 },
    { header: "PIC", key: "pic", width: 22 },
    { header: "WhatsApp PIC", key: "pic_wa", width: 16, align: "center" },
    { header: "Status Bayar", key: "bayar", width: 20, align: "center", tone: toneBayar },
    { header: "Gelombang Harga", key: "gelombang", width: 16, align: "center" },
    { header: "Harga Gelombang", key: "harga_gelombang", width: 15, align: "right", format: RP },
    { header: "Potongan", key: "potongan", width: 13, align: "right", format: RP },
    { header: "Tagihan", key: "tagihan", width: 14, align: "right", format: RP },
    { header: "Dibayar", key: "dibayar", width: 14, align: "right", format: RP },
    { header: "Bukti Transfer", key: "bukti", width: 10, align: "center" },
    { header: "Kehadiran", key: "hadir", width: 11, align: "center", tone: (v) => (v === "Hadir" ? TONE.hijau : undefined) },
    { header: "Waktu Hadir", key: "waktu_hadir", width: 18, align: "center" },
    { header: "No. Sertifikat", key: "sertifikat", width: 14, align: "center" },
  ];

  const kolomKarya = [
    { header: "Judul Karya", key: "karya", width: 30 },
    { header: "Status Karya", key: "karya_status", width: 15, align: "center", tone: toneKarya },
    { header: "Tautan Karya", key: "karya_link", width: 36 },
    { header: "Dikirim", key: "karya_kirim", width: 18, align: "center" },
    { header: "Juri Menilai", key: "juri", width: 10, align: "center" },
    { header: "Rata-rata Nilai", key: "nilai", width: 12, align: "center", format: "0.00" },
  ];

  const lunas = peserta.filter((p) => p.nominal > 0 || ["settlement", "success"].includes(p.status_pembayaran)).length;
  const hadir = peserta.filter((p) => p.hadir).length;

  return buildSheet(wb, sheetName, {
    title: `Daftar Peserta — ${event.nama}`,
    info: [
      `Jenis: ${lomba ? "Lomba (peserta = lembaga)" : "Non-lomba (peserta = anggota)"}  ·  Harga: ${rentangHarga(event, peserta)}  ·  Kuota: ${event.kuota ?? "tanpa batas"}`,
      `Jadwal: ${wib(event.waktu_mulai, false)} – ${wib(event.waktu_selesai, false)}  ·  Lokasi: ${event.lokasi || "-"}`,
      `Total ${peserta.length} pendaftar  ·  ${lunas} lunas  ·  ${hadir} hadir${dibuatOleh ? `  ·  Dibuat oleh: ${dibuatOleh}` : ""}`,
      stamp(),
    ],
    columns: lomba ? [...kolomDasar, ...kolomKarya] : kolomDasar,
    rows,
    totals: { tagihan: "SUM", dibayar: "SUM" },
    totalLabel: "TOTAL",
  });
};

const RP = '"Rp" #,##0';

const rentangHarga = (event, peserta = []) => {
  // Endpoint daftar peserta tidak mengirim harga_min/harga_max; turunkan dari
  // nominal gelombang tiap baris supaya judul ekspor tetap jujur.
  const nominal = peserta
    .map((p) => Number(p.harga_gelombang || 0))
    .filter((n) => n > 0);
  const min = Number(event.harga_min || (nominal.length ? Math.min(...nominal) : 0));
  const max = Number(event.harga_max || (nominal.length ? Math.max(...nominal) : 0));
  if (!min && !max) return `Rp ${Number(event.htm || 0).toLocaleString("id-ID")}`;
  if (min === max) return `Rp ${min.toLocaleString("id-ID")}`;
  return `Rp ${min.toLocaleString("id-ID")} – Rp ${max.toLocaleString("id-ID")}`;
};
const hariIni = () => new Date().toISOString().slice(0, 10);
const stamp = () => `Dicetak: ${wib(new Date())} WIB`;

const LABEL_BAYAR = {
  settlement: "Lunas",
  success: "Lunas",
  pending: "Menunggu bayar",
  menunggu_verifikasi: "Menunggu verifikasi",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  cancel: "Dibatalkan",
  deny: "Ditolak",
};

const toneBayar = (v) => {
  if (v === "Lunas") return TONE.hijau;
  if (v === "Menunggu bayar" || v === "Menunggu verifikasi") return TONE.kuning;
  if (v === "-" || !v) return undefined;
  return TONE.merah;
};

const LABEL_KARYA = { verified: "Terverifikasi", pending: "Menunggu", rejected: "Ditolak" };
const toneKarya = (v) =>
  v === "Terverifikasi" ? TONE.hijau : v === "Menunggu" ? TONE.kuning : v === "Ditolak" ? TONE.merah : undefined;

const persen = (a, b) => (b ? a / b : 0);

/**
 * Rekap seluruh event → workbook 2 sheet: "Rekap per Event" & "Ringkasan".
 */
export const exportRekapXlsx = async ({ events, total, perJenis, dibuatOleh, festivalLabel, participantsMap = {} }) => {
  const wb = await loadWorkbook();

  const rows = events.map((e, i) => ({
    no: i + 1,
    event: e.event,
    festival: e.festival || "-",
    jenis: e.jenis === "lomba" ? "Lomba (lembaga)" : "Non-lomba (anggota)",
    jadwal: `${wib(e.waktu_mulai, false)} – ${wib(e.waktu_selesai, false)}`,
    lokasi: e.lokasi || "-",
    harga: e.harga_min && e.harga_max
      ? (e.harga_min === e.harga_max ? (e.harga_min || 0) : `Rp ${Number(e.harga_min).toLocaleString("id-ID")} – Rp ${Number(e.harga_max).toLocaleString("id-ID")}`)
      : e.htm || 0,
    gelombang: (e.gelombang || []).map((g) => `${g.label}: ${g.jumlah}`).join(", ") || "-",
    kuota: e.kuota ?? "Tanpa batas",
    peserta: e.peserta || 0,
    terisi: e.kuota ? persen(e.peserta, e.kuota) : "-",
    lembaga: e.lembaga || 0,
    lunas: e.lunas || 0,
    pending: (e.pending || 0) + (e.verifikasi || 0),
    gagal: e.gagal || 0,
    hadir: e.hadir || 0,
    kehadiran: persen(e.hadir || 0, e.lunas || 0),
    sertifikat: e.sertifikat || 0,
    karya: e.jenis === "lomba" ? e.karya || 0 : "-",
    pendapatan: e.pendapatan || 0,
    potensi: e.potensi || 0,
  }));

  buildSheet(wb, "Rekap per Event", {
    title: "Laporan Rekapitulasi Event — MPJ Fest",
    info: [
      festivalLabel ? `Festival: ${festivalLabel}` : "Festival: semua",
      `Jumlah event: ${events.length}${dibuatOleh ? `  ·  Dibuat oleh: ${dibuatOleh}` : ""}`,
      stamp(),
    ],
    columns: [
      { header: "No", key: "no", width: 5, align: "center" },
      { header: "Event", key: "event", width: 32 },
      { header: "Festival", key: "festival", width: 22 },
      { header: "Jenis", key: "jenis", width: 20, align: "center" },
      { header: "Jadwal", key: "jadwal", width: 26, align: "center" },
      { header: "Lokasi", key: "lokasi", width: 30 },
      { header: "Harga Gelombang", key: "harga", width: 24, align: "right" },
      { header: "Sebaran Gelombang", key: "gelombang", width: 34 },
      { header: "Kuota", key: "kuota", width: 12, align: "center" },
      { header: "Pendaftar", key: "peserta", width: 11, align: "center" },
      { header: "Kuota Terisi", key: "terisi", width: 11, align: "center", format: "0%" },
      { header: "Lembaga", key: "lembaga", width: 10, align: "center" },
      { header: "Lunas", key: "lunas", width: 9, align: "center" },
      { header: "Belum Lunas", key: "pending", width: 12, align: "center" },
      { header: "Gagal / Batal", key: "gagal", width: 12, align: "center" },
      { header: "Hadir", key: "hadir", width: 9, align: "center" },
      { header: "% Hadir (dari lunas)", key: "kehadiran", width: 14, align: "center", format: "0%" },
      { header: "Sertifikat", key: "sertifikat", width: 11, align: "center" },
      { header: "Karya Masuk", key: "karya", width: 11, align: "center" },
      { header: "Pendapatan (Lunas)", key: "pendapatan", width: 20, align: "right", format: RP },
      { header: "Potensi (Belum Lunas)", key: "potensi", width: 20, align: "right", format: RP },
    ],
    rows,
    totals: {
      peserta: "SUM",
      lembaga: "SUM",
      lunas: "SUM",
      pending: "SUM",
      gagal: "SUM",
      hadir: "SUM",
      sertifikat: "SUM",
      pendapatan: "SUM",
      potensi: "SUM",
    },
  });

  const pend = total.peserta || 0;
  buildKeyValueSheet(wb, "Ringkasan", {
    title: "Ringkasan Laporan Festival",
    rows: [
      { section: "Cakupan" },
      { label: "Festival", value: festivalLabel || "Semua festival" },
      { label: "Jumlah event", value: total.event ?? events.length },
      { label: "Dicetak", value: `${wib(new Date())} WIB`, note: dibuatOleh ? `Oleh ${dibuatOleh}` : "" },

      { section: "Peserta" },
      { label: "Total pendaftar", value: pend, bold: true },
      { label: "Jalur lomba (lembaga)", value: perJenis?.lomba || 0, note: "Peserta = lembaga, anggota sebagai perwakilan" },
      { label: "Jalur non-lomba (anggota)", value: perJenis?.non_lomba || 0, note: "Peserta = anggota" },
      { label: "Lembaga terlibat", value: total.lembaga || 0, note: "Dihitung per event (lembaga yang sama di 2 event terhitung 2)" },

      { section: "Pembayaran" },
      { label: "Lunas", value: total.lunas || 0, note: `${Math.round(persen(total.lunas || 0, pend) * 100)}% dari pendaftar` },
      { label: "Menunggu bayar", value: total.pending || 0 },
      { label: "Menunggu verifikasi", value: total.verifikasi || 0, note: "Bukti transfer belum diperiksa panitia" },
      { label: "Gagal / kedaluwarsa / batal", value: total.gagal || 0 },

      { section: "Pelaksanaan" },
      { label: "Hadir (sudah scan)", value: total.hadir || 0, note: `${Math.round(persen(total.hadir || 0, total.lunas || 0) * 100)}% dari peserta lunas` },
      { label: "Sertifikat terbit", value: total.sertifikat || 0 },
      { label: "Karya masuk (lomba)", value: total.karya || 0 },

      { section: "Keuangan" },
      { label: "Pendapatan terkonfirmasi", value: total.pendapatan || 0, format: RP, bold: true, note: "Jumlah lunas × HTM tiap event" },
      { label: "Potensi belum masuk", value: total.potensi || 0, format: RP, note: "Menunggu bayar + menunggu verifikasi × HTM" },
    ],
  });


  // ==========================================================
  // SHEET PER EVENT: DAFTAR PESERTA SETIAP EVENT
  // ==========================================================
  const usedSheetNames = new Set(["rekap per event", "ringkasan"]);

  events.forEach((ev) => {
    const rawList = participantsMap[ev.event_id] || [];
    const eventObj = {
      nama: ev.event,
      jenis: ev.jenis,
      htm: ev.htm,
      kuota: ev.kuota,
      waktu_mulai: ev.waktu_mulai,
      waktu_selesai: ev.waktu_selesai,
      lokasi: ev.lokasi,
    };

    // Bersihkan nama sheet (max 31 karakter)
    const sheetTitle = sanitizeSheetName(ev.event, `Event ${ev.event_id}`, usedSheetNames);

    appendPesertaSheet(wb, {
      event: eventObj,
      peserta: rawList,
      sheetName: sheetTitle,
      dibuatOleh,
    });
  });

  await downloadWorkbook(wb, `Rekap_MPJ_Fest_${hariIni()}.xlsx`);
};

/**
 * Daftar peserta satu event → workbook: "Peserta" (+ "Ringkasan" kecil).
 */
export const exportPesertaXlsx = async ({ event, peserta, dibuatOleh }) => {
  const wb = await loadWorkbook();
  appendPesertaSheet(wb, {
    event,
    peserta,
    sheetName: "Peserta",
    dibuatOleh,
  });
  await downloadWorkbook(wb, `Peserta_${namaFile(event.nama)}_${hariIni()}.xlsx`);
};
