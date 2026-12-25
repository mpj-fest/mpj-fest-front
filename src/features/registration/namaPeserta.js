/**
 * Nama yang ditampilkan untuk satu baris pendaftaran.
 *
 * Kegiatan non-lomba: pemilik tiket (peserta_nama / akun pemilik). Baris
 * bundle lama menyimpan pic_user_id orang lain, sehingga memakai nama PIC
 * membuat nama di kartu berbeda dengan nama di tiket yang dibuka.
 * Lomba: anggota perwakilan (PIC) tetap didahulukan.
 */
export function namaPeserta(reg) {
  if (!reg) return "";
  const lomba = (reg.event?.jenis || "").toLowerCase() === "lomba";
  return lomba
    ? reg.pic?.nama || reg.peserta_nama || reg.user?.nama || ""
    : reg.peserta_nama || reg.user?.nama || reg.pic?.nama || "";
}
