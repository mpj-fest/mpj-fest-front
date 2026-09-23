import { z } from "zod";

/**
 * Skema klaim akun Admin Pesantren memakai NIP.
 * Klaim NIAM sudah dihentikan (11 Sep 2026).
 */
export const nipSchema = z.object({
  nip: z
    .string()
    .min(1, "NIP wajib diisi")
    .min(5, "NIP minimal 5 digit")
    .regex(/^\d+$/, "NIP hanya boleh berisi angka"),
});

export const claimPesantrenSchema = z
  .object({
    nama: z.string().min(3, "Nama lengkap minimal 3 karakter"),

    email: z.string().email("Email tidak valid"),

    whatsapp: z
      .string()
      .optional()
      .refine((value) => !value || /^[0-9+\-\s]{8,20}$/.test(value), {
        message: "Nomor WhatsApp tidak valid",
      }),

    password: z.string().min(8, "Minimal 8 karakter"),

    password_confirmation: z.string().min(8, "Minimal 8 karakter"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Konfirmasi sandi tidak sama",
    path: ["password_confirmation"],
  });
