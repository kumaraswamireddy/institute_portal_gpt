"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {

const router = useRouter();
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/auth/me`, { credentials: "include" });
        if (!r.ok) return;
        const { user } = await r.json();
        if (user?.role === "institute_owner") router.replace("/institute/dashboard");
        else if (user?.role === "student") router.replace("/student/dashboard");
      } catch {}
    })();
  }, [api, router]);

  const googleStart = () => {
    // backend OAuth start -> frontend callback
    const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
    const app = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    window.location.href = `${api}/auth/google?redirect_uri=${encodeURIComponent(
      `${app}/auth/google/callback`
    )}`;
  };

  return (
    <main className="min-h-dvh bg-[radial-gradient(90%_120%_at_0%_0%,#eef2ff_0%,#ffffff_40%,#f7f7fb_100%)]">
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-3xl border border-slate-200/70 bg-white shadow-xl shadow-slate-200/40">
          <div className="flex items-center gap-3 border-b border-slate-100 px-8 pb-6 pt-8">
            {/* mini header icons */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              {/* user icon */}
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-indigo-600">
                <path
                  fill="currentColor"
                  d="M12 12a5 5 0 1 0-4.999-5A5 5 0 0 0 12 12m0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5"
                />
              </svg>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              {/* building icon */}
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-600">
                <path
                  fill="currentColor"
                  d="M3 20h18v2H3zm2-2h14V6H5zm2-4h2v2H7zm0-4h2v2H7zm4 4h2v2h-2zm0-4h2v2h-2zm4 4h2v2h-2zm0-4h2v2h-2zM9 2h6v2H9z"
                />
              </svg>
            </div>
            <h1 className="ml-1 text-xl font-semibold tracking-tight text-slate-900">
              Student & Institute Portal
            </h1>
          </div>

          <div className="space-y-6 px-8 py-8">
            <p className="text-slate-600">
              Sign in with your Google account to access your dashboard.
            </p>

            <button
              onClick={googleStart}
              className="group relative mx-auto flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[15px] font-medium text-slate-800 shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Sign in with Google"
            >
              <span className="absolute left-4 flex h-6 w-6 items-center justify-center rounded">
                {/* Google G */}
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.9 29.4 36 24 36c-7.2 0-13-5.8-13-13S16.8 10 24 10c3.1 0 5.9 1.1 8.1 2.9l5.7-5.7C34 3.4 29.2 1.5 24 1.5 12 1.5 2.5 11 2.5 23S12 44.5 24 44.5c11 0 20.5-9 20.5-20.5 0-1.4-.2-2.8-.6-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.9 16 19.1 14 24 14c3.1 0 5.9 1.1 8.1 2.9l5.7-5.7C34 7.4 29.2 5.5 24 5.5c-7.3 0-13.6 3.7-17.7 9.2z" />
                  <path fill="#4CAF50" d="M24 44.5c5.3 0 10.1-1.8 13.8-4.9l-6.4-5.2C29.3 35.9 26.8 36.7 24 36c-5.4 0-9.9-3.1-11.7-7.6l-6.5 5C9.9 41.1 16.4 44.5 24 44.5z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.3 3.5-4.3 6.1-7.8 7.3l6.4 5.2c3.8-3.5 6.1-8.6 6.1-14.5 0-1.4-.2-2.8-.6-3.5z" />
                </svg>
              </span>
              <span className="pl-3">Sign in with Google</span>
            </button>

            <p className="text-center text-xs text-slate-500">
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
