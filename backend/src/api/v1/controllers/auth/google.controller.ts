// backend/src/api/v1/controllers/auth/google.controller.ts
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

// --- Google OAuth endpoints (Code flow)
const GOOGLE_AUTH_URL  = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USER_URL  = "https://www.googleapis.com/oauth2/v3/userinfo";

/**
 * Environment (dev-safe defaults)
 * NOTE:
 * - GOOGLE_PUBLIC_REDIRECT_URI must be the BACKEND callback, e.g.:
 *   http://localhost:4000/api/v1/auth/google/callback
 * - APP_CALLBACK_PATH should match your Next.js page path (default /google/callback)
 */
const {
  NODE_ENV = "development",

  GOOGLE_PUBLIC_CLIENT_ID,
  GOOGLE_PUBLIC_CLIENT_SECRET,
  GOOGLE_PUBLIC_REDIRECT_URI,

  APP_URL = "http://localhost:3000",
  APP_CALLBACK_PATH = "/google/callback",

  JWT_SECRET = "change-me",
  JWT_EXPIRES_IN = "15m",
  REFRESH_TOKEN_TTL = "30d",
  APP_REFRESH_COOKIE_NAME, // in dev we'll fallback to "app_refresh"
} = process.env;

const isProd = NODE_ENV === "production";
const COOKIE_NAME = APP_REFRESH_COOKIE_NAME || (isProd ? "__Host-app_refresh" : "app_refresh");

// ---------- helpers ----------
function signAccessToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
function signRefreshToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_TTL });
}
function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd, // must be false on http://localhost; true in prod
    sameSite: "lax",
    path: "/",
  });
}

// ---------- role lookup helper ----------

const prisma = new PrismaClient();

async function lookupRoleForSub(googleSub: string): Promise<"student"|"institute_owner"|null> {
  try {
    // plural delegates because your models are `students` / `institute_owners`
    const Owners = (prisma as any).institute_owners;
    const Students = (prisma as any).students;

    // Prefer owner if both exist (shouldn’t, but be deterministic)
    if (Owners) {
      const owner = await Owners.findFirst({
        where: { owner_google_id: googleSub },
        select: { owner_id: true },
      });
      if (owner) return "institute_owner";
    }
    if (Students) {
      const stu = await Students.findFirst({
        where: { stu_google_id: googleSub },
        select: { stu_student_id: true },
      });
      if (stu) return "student";
    }
  } catch (e) {
    console.error("role lookup failed", e);
  }
  return null;
}

/** Read & verify the refresh cookie (exported for other controllers) */
export function readRefresh(req: Request) {
  const raw = req.cookies?.[COOKIE_NAME];
  if (!raw) return null;
  try {
    return jwt.verify(raw, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

/** Normalize role inputs to a stable internal value */
function normalizeRole(input: unknown): "student" | "institute_owner" | null {
  if (!input) return null;
  const s = String(input).trim();
  const lower = s.toLowerCase();
  if (lower === "student") return "student";
  if (lower === "institute_owner" || lower === "institute owner" || lower === "owner") {
    return "institute_owner";
  }
  // explicitly accept "Institute_owner"
  if (s === "Institute_owner") return "institute_owner";
  return null;
}

// ---------- routes ----------

/**
 * Step 1: Start Google OAuth → redirect to Google
 * GET /api/v1/auth/google
 */
export async function googleStart(_req: Request, res: Response) {
  if (!GOOGLE_PUBLIC_CLIENT_ID || !GOOGLE_PUBLIC_REDIRECT_URI) {
    return res.status(500).json({
      error: "server_misconfig",
      missing: {
        GOOGLE_PUBLIC_CLIENT_ID: !GOOGLE_PUBLIC_CLIENT_ID,
        GOOGLE_PUBLIC_REDIRECT_URI: !GOOGLE_PUBLIC_REDIRECT_URI,
      },
    });
  }

  const url = new URL(GOOGLE_AUTH_URL);
  url.searchParams.set("client_id", GOOGLE_PUBLIC_CLIENT_ID);
  url.searchParams.set("redirect_uri", GOOGLE_PUBLIC_REDIRECT_URI); // must EXACTLY match Google Console
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  // For CSRF, you can add & verify a state param later

  res.redirect(302, url.toString());
}

/**
 * Step 2: Google callback → exchange code, set cookie, bounce to the app
 * GET /api/v1/auth/google/callback
 */
export async function googleCallback(req: Request, res: Response) {
  const code = String(req.query.code || "");
  if (!code) return res.status(400).json({ error: "missing_code" });

  if (!GOOGLE_PUBLIC_CLIENT_ID || !GOOGLE_PUBLIC_CLIENT_SECRET || !GOOGLE_PUBLIC_REDIRECT_URI) {
    return res.status(500).json({ error: "server_misconfig" });
  }

  // 1) Exchange code -> tokens
  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_PUBLIC_CLIENT_ID,
      client_secret: GOOGLE_PUBLIC_CLIENT_SECRET,
      redirect_uri: GOOGLE_PUBLIC_REDIRECT_URI, // must match googleStart + console
      grant_type: "authorization_code",
    }).toString(),
  });
  if (!tokenRes.ok) {
    const details = await tokenRes.text().catch(() => "");
    return res.status(400).json({ error: "token_exchange_failed", details });
  }
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  // 2) Fetch user profile
  const uRes = await fetch(GOOGLE_USER_URL, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!uRes.ok) {
    const details = await uRes.text().catch(() => "");
    return res.status(400).json({ error: "userinfo_failed", details });
  }
  const profile = (await uRes.json()) as {
    sub: string;
    email: string;
    name?: string;
    picture?: string;
  };

  // 3) Issue tokens (include Google name/photo so UI can prefill; DB upsert can be separate)
  
  // after fetching `profile` from Google
const roleHint = await lookupRoleForSub(profile.sub);

  const basePayload = {
    sub: profile.sub,
    email: profile.email,
    displayName: profile.name ?? null,
    avatarUrl: profile.picture ?? null,
	role: roleHint ?? null,
    kind: "public",
  };

  // Access token is optional for your current flow; refresh cookie is what /auth/me reads.
  const _access = signAccessToken(basePayload);
  const refresh = signRefreshToken({ ...basePayload, ver: 1 });

  setRefreshCookie(res, refresh);

  // 4) Hand control back to the frontend callback page
  res.redirect(302, `${APP_URL}${APP_CALLBACK_PATH}`);
}

/**
 * Current user probe (reads refresh cookie)
 * GET /api/v1/auth/me
 */
export async function me(req: Request, res: Response) {
  const payload = readRefresh(req);
  if (!payload) return res.status(401).json({ error: "unauthenticated" });

  return res.json({
    user: {
      googleId: payload.sub,
      email: payload.email,
      role: payload.role ?? null,
      name: payload.displayName ?? null,
      avatarUrl: payload.avatarUrl ?? null,
    },
  });
}

/**
 * Set role selected during onboarding
 * POST /api/v1/auth/role
 * body: { role: "student" | "Institute_owner" }
 */
export async function setRole(req: Request, res: Response) {
  const payload = readRefresh(req);
  if (!payload) return res.status(401).json({ error: "unauthenticated" });

  const normalized = normalizeRole((req.body ?? {}).role);
  if (!normalized) return res.status(400).json({ error: "invalid_role" });

  // Re-issue refresh with role; preserve name/photo
  const refresh = signRefreshToken({
    sub: payload.sub,
    email: payload.email,
    displayName: payload.displayName ?? null,
    avatarUrl: payload.avatarUrl ?? null,
    role: normalized,
    kind: "public",
    ver: (payload.ver ?? 0) + 1,
  });

  setRefreshCookie(res, refresh);

  return res.json({
    ok: true,
    user: { googleId: payload.sub, email: payload.email, role: normalized },
  });
}

/**
 * Logout (clear refresh cookie)
 * POST /api/v1/auth/logout
 */
export async function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
  res.json({ ok: true });
}
