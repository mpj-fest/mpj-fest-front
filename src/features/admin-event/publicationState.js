export function publicationState(voting) {
  if (!voting) return {
    published: false,
    disabled: true,
    label: "Simpan pengaturan terlebih dahulu",
  };
  const published = voting.is_published === true;
  return {
    published,
    disabled: false,
    label: published ? "Tarik Publikasi" : "Publikasikan Voting",
  };
}
