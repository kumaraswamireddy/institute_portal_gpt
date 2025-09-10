import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  // Server
  PORT: z.string().default("4000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Google OAuth (PUBLIC app only)
  GOOGLE_PUBLIC_CLIENT_ID: z.string().min(1, "Missing GOOGLE_PUBLIC_CLIENT_ID"),
  GOOGLE_PUBLIC_CLIENT_SECRET: z.string().min(1, "Missing GOOGLE_PUBLIC_CLIENT_SECRET"),
  GOOGLE_PUBLIC_REDIRECT_URI: z.string().url("GOOGLE_PUBLIC_REDIRECT_URI must be a URL"),

  // App URLs
  APP_URL: z.string().url().default("http://localhost:3000"),

  // Tokens & cookies
  JWT_SECRET: z.string().min(8, "JWT_SECRET must be at least 8 chars"),
  JWT_EXPIRES_IN: z.string().default("15m"),
  REFRESH_TOKEN_TTL: z.string().default("30d"),
  APP_REFRESH_COOKIE_NAME: z.string().default("__Host-app_refresh"),

  // CORS
  CORS_ORIGIN: z.string().optional(), // comma-separated list; fallback added below
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = {
  ...parsed.data,
  // provide sensible default origins for local dev if CORS_ORIGIN not set
  CORS_ORIGINS: parsed.data.CORS_ORIGIN
    ? parsed.data.CORS_ORIGIN.split(",").map((s) => s.trim())
    : ["http://localhost:3000", "http://localhost:3001"],
};
