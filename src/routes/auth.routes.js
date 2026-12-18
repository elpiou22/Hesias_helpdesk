import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";
import { authSchema } from "../schemas/auth.schema.js";
import { login, register, signToken } from "../services/auth.service.js";
import { HttpError } from "../HttpError.js";

export const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15 });
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 2 * 60 * 60 * 1000,
};

/**
 * Affiche le formulaire de connexion.
 */
router.get("/login", (_req, res) =>
  res.render("auth", { mode: "login", error: null }),
);

/**
 * Affiche le formulaire de création de compte.
 */
router.get("/register", (_req, res) =>
  res.render("auth", { mode: "register", error: null }),
);

/**
 * Connecte l'utilisateur et crée son cookie.
 */
router.post("/login", limiter, async (req, res, next) => {
  try {
    const { email, password } = authSchema.parse(req.body);
    const user = await login(email, password);
    return res.cookie("token", signToken(user.id), cookieOptions).redirect("/");
  } catch (error) {
    if (error instanceof ZodError) {
      return res
        .status(400)
        .render("auth", {
          mode: "login",
          error: "Email ou mot de passe incorrect",
        });
    }
    if (error instanceof HttpError) {
      return res
        .status(error.status)
        .render("auth", { mode: "login", error: error.message });
    }
    return next(error);
  }
});

/**
 * Crée un compte et connecte l'utilisateur.
 */
router.post("/register", limiter, async (req, res, next) => {
  try {
    const { email, password } = authSchema.parse(req.body);
    const user = await register(email, password);
    return res.cookie("token", signToken(user.id), cookieOptions).redirect("/");
  } catch (error) {
    if (error instanceof ZodError) {
      return res
        .status(400)
        .render("auth", {
          mode: "register",
          error: "Email invalide ou mot de passe trop court",
        });
    }
    if (error?.code === "P2002") {
      return res
        .status(409)
        .render("auth", {
          mode: "register",
          error: "Cet email possède déjà un compte",
        });
    }
    return next(error);
  }
});
/**
 * Déconnecte l'utilisateur.
 */
router.post("/logout", (_req, res) =>
  res.clearCookie("token").redirect("/login"),
);
