"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function GoogleCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const api = process.env.NEXT_PUBLIC_API_BASE!;
        const res = await fetch(`${api}/auth/me`, { credentials: "include" });
        if (!res.ok) throw new Error("unauthenticated");
        const { user } = await res.json();
        router.replace(user?.role
          ? (user.role === "student" ? "/student/dashboard" : "/institute/dashboard")
          : "/onboarding/role");
      } catch {
        router.replace("/login?error=Could not establish session");
      }
    })();
  }, [router]);

  return <p className="p-6">Completing sign-in…</p>;
}
