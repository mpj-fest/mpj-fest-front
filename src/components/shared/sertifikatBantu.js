/**
 * Bantuan lembar sertifikat yang tidak bergantung pada React.
 */

/**
 * Penanda tangan yang tampil (maksimal dua: kiri, kanan). Server baru
 * mengirim `signers`; server lama hanya kunci tunggal `signer_*`.
 */
export function daftarPenandaTangan(config = {}) {
  const daftar = Array.isArray(config.signers) && config.signers.length
    ? config.signers
    : [{ name: config.signer_name, position: config.signer_position, signature_url: config.signature_url }];

  return daftar
    .filter((p) => p && (p.name || p.position))
    .slice(0, 2)
    .map((p) => ({ name: p.name || "", position: p.position || "", signatureUrl: p.signature_url || null }));
}

/** Ukuran huruf nama penerima: nama panjang mengecil agar tetap satu sampai dua baris. */
export function ukuranNama(nama = "") {
  const panjang = String(nama).trim().length;
  // Area isi sekitar 675 px (panel identitas di kiri).
  if (panjang <= 20) return 52;
  if (panjang <= 28) return 44;
  if (panjang <= 38) return 36;
  return 30;
}

/** URL berkas unggahan (`/storage/...`) memakai alamat API; URL lengkap dipakai apa adanya. */
export function urlBerkas(baseUrl, path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${baseUrl}${path}`;
}
