import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/db.js";
const passwordHash = await bcrypt.hash("Admin", 12);
for (const [email, role] of [
  ["admin@hesias.fr", "ADMIN"],
  ["laurent@hesias.fr", "TECH"],
  ["kevin@hesias.fr", "USER"],
]) {
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, role, passwordHash },
  });
}
const user = await prisma.user.findUniqueOrThrow({
  where: { email: "kevin@hesias.fr" },
});
const tech = await prisma.user.findUniqueOrThrow({
  where: { email: "laurent@hesias.fr" },
});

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
