import { z } from "zod";

export const authSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(72),
});

export const roleSchema = z.object({
  role: z.enum(["USER", "TECH", "ADMIN"]),
});
