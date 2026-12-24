import { keWib } from "../../utils/waktuWib.js";

export function publicationState(voting, form, saving = false) {
  if (!voting) return {
    published: false,
    disabled: true,
    label: "Simpan pengaturan terlebih dahulu",
  };
  const published = voting.is_published === true;
  const dirty = form && ["waktu_buka", "waktu_tutup", "batas_voting", "harga_vote", "tampil_hasil"].some((key) => {
    // Waktu tersimpan (ISO UTC) dan isian formulir (WIB) disamakan dulu
    // sebelum dibandingkan, supaya tombol publikasi tidak selalu terkunci.
    const saved = key.startsWith("waktu_") ? keWib(voting[key]) || "" : voting[key] ?? (key === "tampil_hasil" ? false : "");
    return String(form[key]) !== String(saved);
  });
  return {
    published,
    disabled: Boolean(dirty || saving),
    label: saving ? "Menyimpan pengaturan…" : dirty ? "Simpan perubahan terlebih dahulu" : published ? "Tarik Publikasi" : "Publikasikan Voting",
  };
}
