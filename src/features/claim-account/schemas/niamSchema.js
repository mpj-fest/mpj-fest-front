import { z } from "zod";

export const niamSchema = z.object({
  niam: z
    .string()
    .min(1, "NIAM wajib diisi")
    .min(5, "NIAM minimal 5 digit")
    .regex(/^\d+$/, "NIAM hanya boleh berisi angka"),
});