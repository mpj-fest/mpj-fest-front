import { z } from "zod";

export const loginSchema =
  z.object({
    email: z
      .string()
      .min(3, "Email, NIP, atau NIAM wajib diisi"),
    password: z
      .string()
      .min(1, "Sandi wajib diisi"),
  });