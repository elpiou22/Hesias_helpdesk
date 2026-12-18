const socket = io();
const message = document.querySelector("#live-message");
const ticketId = Number(message?.dataset.ticket);

// Rejoint le salon du ticket.
if (ticketId) socket.on("connect", () => socket.emit("watch", ticketId, () => {}));

/**
 * Actualise le contenu de la page.
 */
async function showUpdate() {
  const response = await fetch(window.location.href);
  if (!response.ok) return;
  const html = await response.text();
  const page = new DOMParser().parseFromString(html, "text/html");
  const content = page.querySelector("main");
  if (content) document.querySelector("main").innerHTML = content.innerHTML;
}
// Actualise la page quand un ticket est créé ou modifié.
socket.on("nouveau-ticket", showUpdate);
socket.on("ticket-modifie", ({ id }) => { if (!ticketId || ticketId === id) showUpdate(); });
