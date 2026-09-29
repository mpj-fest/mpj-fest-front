import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Label bawaan per kolom `role`. */
const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin_event: "Admin Event",
  peserta: "Peserta",
  juri: "Juri",
};

/**
 * Label peran untuk badge (sidebar & header).
 *
 * Akun Admin Pesantren disimpan sebagai `role: "peserta"` + `status_anggota:
 * "admin_pesantren"` (agar tetap memakai alur peserta), jadi badge-nya WAJIB
 * dibaca dari `status_anggota` — bukan `role` — supaya tidak tampil "Peserta".
 */
export function getRoleLabel(user) {
  if (!user) return "-";
  if (user.status_anggota === "admin_pesantren") return "Admin Pesantren";
  return ROLE_LABELS[user.role] || "-";
}
