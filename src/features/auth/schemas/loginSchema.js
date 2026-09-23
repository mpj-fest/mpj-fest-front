import { z } from "zod";

export const loginSchema =
  z.object({
    email: z
      .string()
      .min(3, "Email atau NIP wajib diisi"),
    password: z
      .string()
      .min(8, "Minimal 8 karakter"),
  });