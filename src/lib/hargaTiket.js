import { formatRupiah, formatTanggal } from "./format";

/**
 * Satu sumber teks harga tiket. Dipakai kartu event di landing, halaman
 * detail publik, detail peserta, dan ringkasan checkout supaya label serta
 * nominalnya tidak pernah berbeda antar halaman.
 *
 * Semua data berasal dari `harga_info` yang dihitung server:
 * label gelombang, harga berlaku, harga coret, sisa kuota, gelombang berikut.
 */
export function judulHarga(info, jenis) {
  if (info?.judul) return info.judul;
  return jenis === "lomba" ? "Biaya per Entry" : "Tiket Rangkaian Penuh";
}

/** "Tiket Rangkaian Penuh – Early Bird" (label kosong → judul saja). */
export function labelHarga(info, jenis) {
  const judul = judulHarga(info, jenis);
  return info?.label ? `${judul} – ${info.label}` : judul;
}

/** "50 peserta" / "100 lembaga" — satuan mengikuti jenis event. */
export function satuanPeserta(event) {
  return event?.jenis === "lomba" ? "lembaga" : "peserta";
}

export function hargaBerlaku(event) {
  const info = event?.harga_info;
  if (info && Number(info.harga) >= 0) return Number(info.harga);
  return Number(event?.htm_berlaku ?? event?.htm ?? 0);
}

export function hargaCoret(event) {
  const info = event?.harga_info;
  if (!info?.harga_coret) return null;
  const coret = Number(info.harga_coret);
  return coret > Number(info.harga) ? coret : null;
}

/** "Rp 30.000/peserta" — dipakai di ringkasan singkat. */
export function hargaSingkat(event) {
  const satuan = event?.jenis === "lomba" ? "entry" : "peserta";
  return `${formatRupiah(hargaBerlaku(event))}/${satuan}`;
}

/** Catatan kuota gelombang aktif, mis. "Kuota 50 peserta (sisa 12)". */
export function catatanKuota(event) {
  const info = event?.harga_info;
  if (!info?.kuota) return null;

  const satuan = satuanPeserta(event);
  if (info.sisa === 0) return `Kuota ${info.kuota} ${satuan} sudah habis`;

  if (info.sisa !== null && info.sisa !== undefined && info.sisa < info.kuota) {
    return `Kuota ${info.kuota} ${satuan} · sisa ${info.sisa}`;
  }

  return `Kuota ${info.kuota} ${satuan}`;
}

/** "Setelah kuota habis: Gelombang 1 Rp 130.000 (s.d. 18 Desember 2026)". */
export function catatanGelombangBerikut(event) {
  const berikut = event?.harga_info?.berikut;
  if (!berikut) return null;

  const akhir = berikut.selesai ? ` (s.d. ${formatTanggal(berikut.selesai)})` : "";
  return `Setelah kuota habis: ${berikut.nama} ${formatRupiah(berikut.harga)}${akhir}`;
}

/** "25–27 Desember 2026" — dipakai penanda Acara Utama. */
export function rentangTanggal(mulai, selesai) {
  if (!mulai) return "-";
  const awal = new Date(mulai);
  const akhir = selesai ? new Date(selesai) : null;

  if (!akhir || Number.isNaN(akhir.getTime())) return formatTanggal(mulai);

  if (awal.toDateString() === akhir.toDateString()) return formatTanggal(mulai);

  if (
    awal.getMonth() === akhir.getMonth() &&
    awal.getFullYear() === akhir.getFullYear()
  ) {
    return `${awal.getDate()}–${akhir.getDate()} ${formatTanggal(mulai).split(" ")[1]} ${awal.getFullYear()}`;
  }

  return `${formatTanggal(mulai)} – ${formatTanggal(selesai)}`;
}
