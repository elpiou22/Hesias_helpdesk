import { ZodError } from "zod";
import { HttpError } from "../HttpError.js";

/**
 * Erreur 404 lorsqu'aucune route n'est trouvée.
 */
export function notFound(_req, _res, next) {
  next(new HttpError(404, "Route introuvable"));
}
/**
 * Renvoie une réponse JSON.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Données invalides" });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON invalide" });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({ error: "Élément introuvable" });
  }
  return res.status(500).json({ error: "Erreur du serveur" });
}
