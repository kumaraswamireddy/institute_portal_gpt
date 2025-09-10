"use client";

import { useEffect, useState } from "react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [user, setUser] = useState<{ name?: string; avatarUrl?: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/auth/me`, { credentials: "include" });
        if (!r.ok) return;
        const { user } = await r.json();
        setUser(user);
      } catch {}
    })();
  }, [api]);

  const onLogout = async () => {
    try {
      await fetch(`${api}/auth/logout`, { method: "POST", credentials: "include" });
    } catch {}
    window.location.href = "/login";
  };

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="text-sm font-semibold text-slate-800">Institute Portal</div>
          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full border" />
            ) : (
              <div className="h-8 w-8 rounded-full border bg-slate-100" />
            )}
            <button
              onClick={onLogout}
              className="rounded-lg border px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
