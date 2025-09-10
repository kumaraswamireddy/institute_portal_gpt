"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Role = "student" | "institute_owner";
type Props = { role: Role; children: React.ReactNode };

export default function RequireRole({ role, children }: Props) {
  const router = useRouter();
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`${api}/auth/me`, { credentials: "include", cache: "no-store" });
        if (!r.ok) return router.replace("/login");
        const { user } = await r.json();
        if (user?.role === role) {
          if (alive) setOk(true);
        } else if (user?.role === "student") {
          router.replace("/student/dashboard");
        } else if (user?.role === "institute_owner") {
          router.replace("/institute/dashboard");
        } else {
          router.replace("/onboarding/role");
        }
      } catch {
        router.replace("/login");
      }
    })();
    return () => { alive = false; };
  }, [api, role, router]);

  if (!ok) {
    return (
      <div className="min-h-dvh grid place-items-center bg-slate-50">
        <div className="w-full max-w-xl rounded-2xl border bg-white p-6 shadow">
          <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-4 w-64 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
