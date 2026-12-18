import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { HttpError } from "../HttpError.js";

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET manquant");
  }
  return process.env.JWT_SECRET;
}

export function signToken(id) {
  return jwt.sign({ id }, getSecret(), { expiresIn: "2h", algorithm: "HS256" });
}

export async function userFromToken(token) {
  const payload = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });

  if (typeof payload !== "object" || !Number.isSafeInteger(payload.id)) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: payload.id },
    select: { id: true, email: true, role: true },
  });
}

export async function register(email, password) {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { email, passwordHash },
    select: { id: true, email: true, role: true },
  });
}

export async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Email ou mot de passe incorrect");
  }

  return user;
}
