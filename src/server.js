import "dotenv/config";
import { createServer } from "node:http";
import { app } from "./app.js";
import { initSocket } from "./socket.js";
const server = createServer(app);
initSocket(server);
const port = Number(process.env.PORT);
server.listen(port, () =>
  console.log(`Serveur démarré : http://localhost:${port}`),
);
