/** Nama yang dikenali panitia untuk satu baris pendaftaran. */
export function namaPendaftar(payment) {
  return (
    payment.peserta_nama ||
    payment.institution?.nama ||
    payment.user?.nama ||
    `#${payment.id}`
  );
}
