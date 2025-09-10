import jwt from "jsonwebtoken";
import { env } from "./env";

type JwtPayload = { sub: string; role?: string };

export function signAccessToken(payload: JwtPayload, ttl = "15m") {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: ttl });
}

export function verifyToken<T = JwtPayload>(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as T;
}
