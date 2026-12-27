/**
 * Bantuan halaman Scan Tiket yang tidak bergantung pada React.
 */

/** Pesan galat yang bisa dipahami petugas, termasuk saat sinyal venue putus. */
export function pesanGalatScan(err) {
  const pesan = err?.response?.data?.message;
  if (pesan) return pesan;
  if (err?.code === "ECONNABORTED") {
    return "Server terlalu lama menjawab. Periksa sinyal lalu coba lagi.";
  }
  if (!err?.response) {
    return "Koneksi ke server terputus. Periksa internet lalu coba lagi.";
  }
  return `Scan gagal (kode ${err.response.status}). Coba lagi.`;
}

/**
 * Kamera membaca QR yang sama berkali-kali selama masih di depan lensa.
 * Kode yang sama dalam `jeda` ms diabaikan supaya hasil hijau tidak langsung
 * tertimpa "sudah absen" dan server tidak dibanjiri permintaan.
 */
export function kodeBaru(terakhir, teks, now = Date.now(), jeda = 5000) {
  return !(terakhir && terakhir.teks === teks && now - terakhir.waktu < jeda);
}

/**
 * Kata pencarian manual: angka saja berarti NIAM (spasi dibuang), selain itu
 * nama peserta. Mengembalikan parameter API, atau null bila terlalu pendek.
 */
export function kataCari(teks) {
  const angka = String(teks ?? "").replace(/\s+/g, "");
  if (/^\d+$/.test(angka)) return angka.length >= 3 ? { niam: angka } : null;
  const nama = String(teks ?? "").trim().replace(/\s+/g, " ");
  return nama.length >= 3 ? { cari: nama } : null;
}

/**
 * Ringkasan isi QR yang ditolak server, supaya petugas tahu apa yang dipindai:
 * tautan ditampilkan nama situsnya, teks lain dipotong.
 */
export function ringkasKode(teks) {
  const isi = String(teks ?? "").trim();
  if (!isi) return "";
  try {
    const url = new URL(isi);
    if (url.protocol === "http:" || url.protocol === "https:") return `tautan ${url.host}`;
  } catch {
    /* bukan URL */
  }
  return isi.length > 40 ? `${isi.slice(0, 40)}...` : isi;
}

/** Pesan kamera sesuai penyebabnya (izin, tidak ada kamera, dipakai aplikasi lain). */
export function pesanKamera(err) {
  const teks = `${err?.name ?? ""} ${err?.message ?? ""} ${typeof err === "string" ? err : ""}`;
  if (/NotAllowed|Permission/i.test(teks)) {
    return "Izin kamera ditolak. Izinkan kamera di pengaturan situs browser, lalu tekan Coba lagi.";
  }
  if (/NotFound|Requested device not found/i.test(teks)) {
    return "Kamera tidak ditemukan di perangkat ini. Pakai check-in manual nama atau NIAM.";
  }
  if (/NotReadable|Could not start video source/i.test(teks)) {
    return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu tekan Coba lagi.";
  }
  return "Kamera tidak dapat dibuka. Tekan Coba lagi atau pakai check-in manual nama atau NIAM.";
}

let konteksAudio = null;

/** Browser HP baru mengizinkan audio setelah sentuhan; panggil saat sentuhan pertama. */
export function siapkanAudio() {
  try {
    const Konteks = window.AudioContext || window.webkitAudioContext;
    if (!Konteks) return null;
    konteksAudio ??= new Konteks();
    konteksAudio.resume?.();
    return konteksAudio;
  } catch {
    return null;
  }
}

/**
 * Bunyi berhasil/gagal dibuat di perangkat (tanpa unduh berkas suara),
 * jadi tetap terdengar walau internet venue lambat. Nada gagal lebih rendah
 * dan lebih panjang agar petugas bisa membedakannya tanpa melihat layar.
 */
export function bunyiScan(ok) {
  try {
    if (!siapkanAudio()) return;
    const osc = konteksAudio.createOscillator();
    const gain = konteksAudio.createGain();
    osc.type = ok ? "sine" : "square";
    osc.frequency.value = ok ? 880 : 220;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(konteksAudio.destination);
    osc.start();
    osc.stop(konteksAudio.currentTime + (ok ? 0.15 : 0.4));
  } catch {
    /* diabaikan: bunyi hanya pelengkap */
  }
}
