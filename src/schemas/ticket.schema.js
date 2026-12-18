import { z } from "zod";

export const ticketSchema = z.object({
  titre: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(5000),
  priorite: z.enum(["BASSE", "NORMALE", "HAUTE"]),
});

export const commentSchema = z.object({
  texte: z.string().trim().min(1).max(5000),
});
export const statusSchema = z.enum(["OUVERT", "EN_COURS", "RESOLU", "FERME"]);
export const updateSchema = z
  .object({
    statut: statusSchema.optional(),
    assigner: z.boolean().optional(),
  })
  .refine((data) => data.statut !== undefined || data.assigner === true);
export const idSchema = z.coerce.number().int().positive();
