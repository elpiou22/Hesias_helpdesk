const socket = io();
const message = document.querySelector("#live-message");
const ticketId = Number(message?.dataset.ticket);
const tickets = document.querySelector("#tickets");

// Rejoint le salon du ticket.
if (ticketId) {
  socket.on("connect", () => {
    socket.emit("watch", ticketId, () => {});
  });
}

/**
 * Met à jour la liste des tickets.
 */
async function updateTickets() {
  const status = new URLSearchParams(window.location.search).get("status");
  let url = "/api/tickets";

  if (status) {
    url += `?status=${encodeURIComponent(status)}`;
  }

  const response = await fetch(url);
  if (!response.ok) return;

  const liste = await response.json();
  tickets.replaceChildren();

  for (const ticket of liste) {
    const row = tickets.insertRow();
    const link = document.createElement("a");
    link.href = `/tickets/${ticket.id}`;
    link.textContent = ticket.titre;
    row.insertCell().append(link);
    row.insertCell().textContent = ticket.statut;
    row.insertCell().textContent = ticket.priorite;
    row.insertCell().textContent = ticket._count.comments;
    row.insertCell().textContent = ticket.technicienId ? "Oui" : "Non";
  }
}

/**
 * Met à jour les informations et les commentaires du ticket.
 */
async function updateTicket() {
  const response = await fetch(`/api/tickets/${ticketId}`);
  if (!response.ok) return;

  const ticket = await response.json();
  document.querySelector("#statut").textContent = ticket.statut;
  const technicien = document.querySelector("#technicien");
  if (ticket.technicien) {
    technicien.textContent = ticket.technicien.email;
  } else {
    technicien.textContent = "Non assigné";
  }

  const comments = document.querySelector("#comments");
  comments.replaceChildren();
  for (const comment of ticket.comments) {
    const article = document.createElement("article");
    const auteur = document.createElement("strong");
    const texte = document.createElement("p");
    auteur.textContent = comment.auteur.email;
    texte.textContent = comment.texte;
    article.append(auteur, ` — ${new Date(comment.createdAt).toLocaleString("fr-FR")}`, texte);
    comments.append(article);
  }

  const form = document.querySelector("#comment-form");
  form.hidden = ticket.statut === "FERME";
  updateActions(ticket);
}

/**
 * Met à jour les boutons selon le statut du ticket.
 */
function updateActions(ticket) {
  const actions = document.querySelector("#actions");
  const role = actions.dataset.role;
  const userId = Number(actions.dataset.userId);
  actions.replaceChildren();

  function addButton(name, value, text) {
    const form = document.createElement("form");
    form.method = "post";
    form.action = `/tickets/${ticket.id}/status`;
    const button = document.createElement("button");
    button.name = name;
    button.value = value;
    button.textContent = text;
    form.append(button);
    actions.append(form);
  }

  if (role !== "USER" && ["OUVERT", "EN_COURS"].includes(ticket.statut)) {
    addButton("assigner", "true", "Prendre en charge");
  }
  if (role !== "USER" && ticket.statut === "EN_COURS") {
    addButton("statut", "RESOLU", "Résoudre");
  }
  if (role !== "USER" && ticket.statut === "RESOLU") {
    addButton("statut", "FERME", "Fermer");
  }
  if (ticket.auteurId === userId && ticket.statut === "RESOLU") {
    addButton("statut", "OUVERT", "Rouvrir");
  }
}

// Actualise la liste quand un ticket est créé ou modifié.
socket.on("nouveau-ticket", () => {
  if (tickets) updateTickets();
});

socket.on("ticket-modifie", ({ id }) => {
  if (tickets) updateTickets();
  if (ticketId === id) updateTicket();
});
