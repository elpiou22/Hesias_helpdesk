import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { userFromToken } from "./services/auth.service.js";
import { getTicket } from "./services/tickets.service.js";

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer);

  io.engine.use(cookieParser());

  io.use(async (socket, next) => {
    try {
      const user = await userFromToken(socket.request.cookies.token ?? "");

      if (!user) {
        return next(new Error("Connexion requise"));
      }

      socket.data.user = user;
      next();
    } catch {
      next(new Error("Connexion requise"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user;

    socket.join(`user:${user.id}`);
    if (user.role !== "USER") {
      socket.join("techniciens");
    }

    socket.on("watch", async (id, ack) => {
      if (
        typeof id !== "number" ||
        !Number.isSafeInteger(id) ||
        typeof ack !== "function"
      ) {
        return;
      }

      try {
        await getTicket(id, user);
        socket.join(`ticket:${id}`);
        ack({ ok: true });
      } catch {
        ack({ error: "Accès refusé" });
      }
    });
  });
}

export function notifyTicket(ticket, event) {
  if (!io) {
    return;
  }

  io.to(`user:${ticket.auteurId}`)
    .to("techniciens")
    .to(`ticket:${ticket.id}`)
    .emit(event, { id: ticket.id });
}
