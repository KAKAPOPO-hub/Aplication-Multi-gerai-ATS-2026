import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().trim().min(1).max(50),
  email: z.email().transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(6)
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
      message: "Password must not exceed 72 UTF-8 bytes",
    }),
});

export const loginSchema = z.object({
  email: z.email().transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(6)
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
      message: "Password must not exceed 72 UTF-8 bytes",
    }),
});
