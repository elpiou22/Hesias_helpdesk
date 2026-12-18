import { prisma } from "../db.js";
import { HttpError } from "../HttpError.js";

const detail = {
  auteur: { select: { id: true, email: true } },
  technicien: { select: { id: true, email: true } },
  comments: {
    include: { auteur: { select: { id: true, email: true } } },
    orderBy: { createdAt: "asc" },
  },
};
export async function listTickets(user, statut) {
  const where = {};

  if (user.role === "USER") {
    where.auteurId = user.id;
  }
  if (statut) {
    where.statut = statut;
  }

  if (user.role === "USER") {
    return prisma.ticket.findMany({
      where,
      include: { _count: { select: { comments: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  const tickets = [];
  const priorites = ["HAUTE", "NORMALE", "BASSE"];

  for (const assigne of [false, true]) {
    for (const priorite of priorites) {
      const groupe = await prisma.ticket.findMany({
        where: {
          ...where,
          priorite,
          technicienId: assigne ? { not: null } : null,
        },
        include: { _count: { select: { comments: true } } },
        orderBy: { createdAt: "asc" },
      });
      tickets.push(...groupe);
    }
  }

  return tickets;
}
export async function getTicket(id, user) {
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: detail,
  });
  if (!ticket) {
    throw new HttpError(404, "Ticket introuvable");
  }
  if (user.role === "USER" && ticket.auteurId !== user.id) {
    throw new HttpError(403, "Accès refusé");
  }
  return ticket;
}
export async function createTicket(user, data) {
  return prisma.ticket.create({ data: { ...data, auteurId: user.id } });
}
export async function changeTicket(id, user, data) {
  return prisma.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({ where: { id } });
    if (!ticket) {
      throw new HttpError(404, "Ticket introuvable");
    }
    if (ticket.statut === "FERME") {
      throw new HttpError(400, "Ce ticket est fermé");
    }
    if (
      data.statut === "OUVERT" &&
      !data.assigner &&
      ticket.statut === "RESOLU" &&
      ticket.auteurId === user.id
    ) {
      return tx.ticket.update({
        where: { id },
        data: { statut: "OUVERT", technicienId: null },
      });
    }
    if (user.role === "USER") {
      throw new HttpError(403, "Action non autorisée");
    }
    if (
      data.assigner &&
      ticket.technicienId &&
      ticket.technicienId !== user.id &&
      user.role !== "ADMIN"
    ) {
      throw new HttpError(403, "Ticket déjà assigné");
    }
    if (
      data.assigner &&
      ticket.statut !== "OUVERT" &&
      ticket.statut !== "EN_COURS"
    ) {
      throw new HttpError(400, "Ce ticket ne peut pas être pris en charge");
    }
    let statut = data.statut;
    if (data.assigner) {
      statut = "EN_COURS";
    }
    if (data.assigner && data.statut && data.statut !== "EN_COURS") {
      throw new HttpError(400, "Statut invalide lors de la prise en charge");
    }
    if (!data.assigner) {
      let allowed = [];
      if (ticket.statut === "EN_COURS") {
        allowed = ["RESOLU"];
      } else if (ticket.statut === "RESOLU") {
        allowed = ["FERME"];
      }
      if (!statut || !allowed.includes(statut)) {
        throw new HttpError(400, "Transition de statut invalide");
      }
    }
    const updateData = { statut };
    if (data.assigner) {
      updateData.technicienId = user.id;
    }

    return tx.ticket.update({
      where: { id },
      data: updateData,
    });
  });
}
export async function addComment(id, user, texte) {
  return prisma.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({ where: { id } });
    if (!ticket) {
      throw new HttpError(404, "Ticket introuvable");
    }
    if (user.role === "USER" && ticket.auteurId !== user.id) {
      throw new HttpError(403, "Accès refusé");
    }
    if (ticket.statut === "FERME") {
      throw new HttpError(400, "Ce ticket est fermé");
    }
    return tx.comment.create({
      data: { texte, ticketId: id, auteurId: user.id },
      include: { auteur: { select: { id: true, email: true } } },
    });
  });
}
