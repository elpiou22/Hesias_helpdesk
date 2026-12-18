import { Router } from "express";
import {
  ticketSchema,
  commentSchema,
  updateSchema,
  idSchema,
  statusSchema,
} from "../schemas/ticket.schema.js";
import {
  listTickets,
  getTicket,
  createTicket,
  changeTicket,
  addComment,
} from "../services/tickets.service.js";
import { notifyTicket } from "../socket.js";

export const router = Router();
/**
 * Renvoie les tickets avec un filtre par statut.
 */
router.get("/", async (req, res) => {
  let statut;
  if (req.query.status) {
    statut = statusSchema.parse(req.query.status);
  } else {
    statut = undefined;
  }
  return res.json(await listTickets(req.user, statut));
});

/**
 * Renvoie un ticket et ses commentaires.
 */
router.get("/:id", async (req, res) =>
  res.json(await getTicket(idSchema.parse(req.params.id), req.user)),
);

/**
 * Crée un ticket.
 */
router.post("/", async (req, res) => {
  const ticket = await createTicket(req.user, ticketSchema.parse(req.body));
  notifyTicket(ticket, "nouveau-ticket");
  return res.status(201).json(ticket);
});

/**
 * Modifie le statut ou assigne un ticket.
 */
router.patch("/:id", async (req, res) => {
  const ticket = await changeTicket(
    idSchema.parse(req.params.id),
    req.user,
    updateSchema.parse(req.body),
  );
  notifyTicket(ticket, "ticket-modifie");
  return res.json(ticket);
});

/**
 * Ajoute un commentaire au ticket.
 */
router.post("/:id/comments", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const comment = await addComment(
    id,
    req.user,
    commentSchema.parse(req.body).texte,
  );
  notifyTicket(await getTicket(id, req.user), "ticket-modifie");
  return res.status(201).json(comment);
});
