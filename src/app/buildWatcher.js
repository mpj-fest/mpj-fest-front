/**
 * Pengawas versi build.
 *
 * Masalah nyata di lapangan: tab/browser ponsel menyimpan bundle lama berhari-hari
 * walau server sudah merilis versi baru. Akibatnya pengguna melihat UI usang
 * (mis. daftar anggota kosong) padahal API & bundle terbaru sudah benar.
 *
 * Solusi: bandingkan nama berkas entry (`/assets/index-<hash>.js`) yang sedang
 * berjalan dengan yang dirujuk index.html terbaru. Bila berbeda, muat ulang.
 * Ada penjaga di sessionStorage supaya tidak terjadi reload berulang.
 */

const ATTEMPT_KEY = "mpj:build-reload";

function entryNameFromDom() {
  const script = document.querySelector('script[type="module"][src*="/assets/index-"]');
  return script ? script.src.split("/").pop() : null;
}

function entryNameFromHtml(html) {
  const match = html.match(/<script[^>]+src="[^"]*\/assets\/(index-[^"]+\.js)"/);
  return match ? match[1] : null;
}

export async function checkOnce() {
  const current = entryNameFromDom();
  if (!current) return;

  try {
    const res = await fetch(`/index.html?ts=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;

    const next = entryNameFromHtml(await res.text());
    if (!next || next === current) return;
    // An in-progress Halaqah form must not lose answers during a build update.
    if (document.querySelector("form[data-halaqah-unsaved]")) return;

    // Sudah pernah mencoba memuat ulang untuk versi ini → berhenti, jangan loop.
    if (sessionStorage.getItem(ATTEMPT_KEY) === next) return;
    sessionStorage.setItem(ATTEMPT_KEY, next);

    window.location.reload();
  } catch {
    // Offline atau jaringan lambat: abaikan, coba lagi di jadwal berikutnya.
  }
}

export function watchBuild() {
  // Jangan ganggu render awal; beri jeda agar halaman tampil dulu.
  setTimeout(checkOnce, 15_000);
  setInterval(checkOnce, 5 * 60_000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkOnce();
  });
}
