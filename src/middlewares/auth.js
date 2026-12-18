import jwt from "jsonwebtoken";
import { HttpError } from "../HttpError.js";
import { userFromToken } from "../services/auth.service.js";

/**
 * Charge l'utilisateur à partir du token.
 */
export async function loadUser(req, res, next) {
  req.user = null;
  const token = req.cookies.token;

  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) {
        return next(error);
      }
      res.clearCookie("token");
    }
  }

  res.locals.user = req.user;
  next();
}

/**
 * Vérifie que l'utilisateur est connecté.
 */
export function requireAuth(req, res, next) {
  if (req.user) {
    return next();
  }
  if (req.path.startsWith("/api/")) {
    return next(new HttpError(401, "Connexion requise"));
  }
  return res.redirect("/login");
}

/**
 * Vérifie le rôle de l'utilisateur.
 */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, "Accès réservé"));
    }
    next();
  };
}
