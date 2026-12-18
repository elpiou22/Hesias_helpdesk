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
 * Affiche les tickets avec un filtre par statut.
 */
router.get("/", async (req, res) => {
  let statut;
  if (req.query.status) {
    statut = statusSchema.parse(req.query.status);
  } else {
    statut = undefined;
  }
  const tickets = await listTickets(req.user, statut);
  return res.render("index", { tickets, statut });
});
/**
 * Crée un ticket.
 */
router.post("/tickets", async (req, res) => {
  const data = ticketSchema.parse(req.body);
  const ticket = await createTicket(req.user, data);
  notifyTicket(ticket, "nouveau-ticket");
  return res.redirect(`/tickets/${ticket.id}`);
});
/**
 * Affiche un ticket et ses commentaires.
 */
router.get("/tickets/:id", async (req, res) => {
  const ticket = await getTicket(idSchema.parse(req.params.id), req.user);
  return res.render("ticket", { ticket });
});
/**
 * Modifie le statut ou assigne un ticket.
 */
router.post("/tickets/:id/status", async (req, res) => {
  const data = updateSchema.parse({
    statut: req.body.statut || undefined,
    assigner: req.body.assigner === "true" || undefined,
  });
  const ticket = await changeTicket(
    idSchema.parse(req.params.id),
    req.user,
    data,
  );
  notifyTicket(ticket, "ticket-modifie");
  return res.redirect(`/tickets/${ticket.id}`);
});
/**
 * Ajoute un commentaire au ticket.
 */
router.post("/tickets/:id/comments", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const { texte } = commentSchema.parse(req.body);
  await addComment(id, req.user, texte);
  const ticket = await getTicket(id, req.user);
  notifyTicket(ticket, "ticket-modifie");
  return res.redirect(`/tickets/${id}`);
});
