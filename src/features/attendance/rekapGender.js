/**
 * Rekap kehadiran per jenis kelamin dari API kehadiran (`gender`).
 * Dihitung dari peserta lunas. "Belum diisi" hanya ditampilkan bila ada.
 */
const LABEL = { putra: "Putra", putri: "Putri", belum_diisi: "Belum diisi" };

export function barisGender(gender) {
  if (!gender) return [];

  return ["putra", "putri", "belum_diisi"]
    .map((kunci) => {
      const g = gender[kunci] || {};
      const pendaftar = Number(g.pendaftar) || 0;
      const hadir = Number(g.hadir) || 0;
      return {
        kunci,
        label: LABEL[kunci],
        pendaftar,
        hadir,
        persen: pendaftar > 0 ? Math.round((hadir / pendaftar) * 100) : null,
      };
    })
    .filter((b) => b.kunci !== "belum_diisi" || b.pendaftar > 0);
}

/** "Putra 12 · Putri 18" untuk rekap sesi (hanya jumlah hadir). */
export function ringkasHadirSesi(gender) {
  if (!gender) return "";
  const bagian = [`Putra ${Number(gender.putra?.hadir) || 0}`, `Putri ${Number(gender.putri?.hadir) || 0}`];
  const lain = Number(gender.belum_diisi?.hadir) || 0;
  if (lain > 0) bagian.push(`Belum diisi ${lain}`);
  return bagian.join(" · ");
}
