import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/db.js";
const passwordHash = await bcrypt.hash("Admin123", 12);
const admin = await prisma.user.findUnique({ where: { email: "admin@hesias.fr" } });
if (!admin) {
  await prisma.user.create({ data: { email: "admin@hesias.fr", role: "ADMIN", passwordHash } });
}

let tech = await prisma.user.findUnique({ where: { email: "laurent@hesias.fr" } });
if (!tech) {
  tech = await prisma.user.create({ data: { email: "laurent@hesias.fr", role: "TECH", passwordHash } });
}

let user = await prisma.user.findUnique({ where: { email: "kevin@hesias.fr" } });
if (!user) {
  user = await prisma.user.create({ data: { email: "kevin@hesias.fr", role: "USER", passwordHash } });
}

if ((await prisma.ticket.count()) === 0) {
  await prisma.ticket.create({
    data: {
      titre: "Imprimante en panne",
      description: "L'imprimante ne répond plus.",
      priorite: "HAUTE",
      auteurId: user.id,
      comments: {
        create: { texte: "Pouvez-vous regarder ?", auteurId: user.id },
      },
    },
  });
  await prisma.ticket.create({
    data: {
      titre: "Wi-Fi instable",
      description: "La connexion coupe régulièrement.",
      statut: "EN_COURS",
      auteurId: user.id,
      technicienId: tech.id,
      comments: {
        create: { texte: "Je regarde le problème.", auteurId: tech.id },
      },
    },
  });
}

await prisma.$disconnect();
