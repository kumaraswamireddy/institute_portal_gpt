import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

const {
  JWT_SECRET = "change-me",
  JWT_EXPIRES_IN = "15m",
  REFRESH_TOKEN_TTL = "30d",
  ADMIN_REFRESH_COOKIE_NAME = "__Host-admin_refresh",
  NODE_ENV,
} = process.env;

const isProd = NODE_ENV === "production";

function signAccessToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
function signRefreshToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_TTL });
}

export async function adminLogin(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ error: "missing_credentials" });

  // NOTE: Prisma model likely maps to camelCase (email, passwordHash) via @map
  // If your model fields differ, tweak here.
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "invalid_credentials" });

  const ok = await bcrypt.compare(password, (user as any).passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });

  // Optional: ensure user has an admin role (super_admin/moderator)
  // If you store roles differently, adjust this check.
  // Example: if user.role?.code not in ["super_admin","moderator"], deny.
  // const roleOk = await hasAdminRole(user.id);
  // if (!roleOk) return res.status(403).json({ error: "forbidden" });

  const accessToken = signAccessToken({ sub: user.id, kind: "admin" });
  const refreshToken = signRefreshToken({ sub: user.id, kind: "admin", ver: 1 });

  // httpOnly refresh cookie for Admin app
  res.cookie(ADMIN_REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProd,          // false on localhost
    sameSite: "lax",
    path: "/",               // keep wide so refresh endpoint can read it later
    maxAge: 1000 * 60 * 60 * 24 * 30, // ~30d
  });

  return res.json({ token: accessToken, user: { id: user.id, email: user.email } });
}

export async function adminLogout(_req: Request, res: Response) {
  res.clearCookie(ADMIN_REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
  return res.json({ ok: true });
}
