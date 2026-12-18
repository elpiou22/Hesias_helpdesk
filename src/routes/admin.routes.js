import { Router } from "express";
import { prisma } from "../db.js";
import { requireRole } from "../middlewares/auth.js";
import { idSchema } from "../schemas/ticket.schema.js";
import { roleSchema } from "../schemas/auth.schema.js";

export const router = Router();
router.use(requireRole("ADMIN"));

/**
 * Affiche la liste des comptes.
 */
router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, createdAt: true },
  });
  return res.render("admin", { users });
});

/**
 * Modifie le rôle d'un compte.
 */
router.post("/users/:id/role", async (req, res) => {
  await prisma.user.update({
    where: { id: idSchema.parse(req.params.id) },
    data: roleSchema.parse(req.body),
  });
  return res.redirect("/admin");
});

/**
 * Supprime un compte.
 */
router.post("/users/:id/delete", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await prisma.user.delete({ where: { id } });
  return res.redirect("/admin");
});
