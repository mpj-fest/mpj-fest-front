export function publicationState(voting, form, saving = false) {
  if (!voting) return {
    published: false,
    disabled: true,
    label: "Simpan pengaturan terlebih dahulu",
  };
  const published = voting.is_published === true;
  const dirty = form && ["waktu_buka", "waktu_tutup", "batas_voting", "harga_vote", "tampil_hasil"].some((key) => {
    const saved = key.startsWith("waktu_") ? voting[key]?.slice(0, 16) || "" : voting[key] ?? (key === "tampil_hasil" ? false : "");
    return String(form[key]) !== String(saved);
  });
  return {
    published,
    disabled: Boolean(dirty || saving),
    label: saving ? "Menyimpan pengaturan…" : dirty ? "Simpan perubahan terlebih dahulu" : published ? "Tarik Publikasi" : "Publikasikan Voting",
  };
}
