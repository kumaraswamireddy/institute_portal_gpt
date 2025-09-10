"use client";

import { useState } from "react";

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setError(null);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    if (!email || !password) return setError("Email and password are required.");

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
      const res = await fetch(`${apiBase}/admin/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",               // to receive the httpOnly refresh cookie
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Login failed");
      }
      // Optional: read access token if you need to set Authorization for XHR calls
      // const { token } = await res.json();

      // Go to admin dashboard
      window.location.href = "/";
    } catch (e: any) {
      setError(e.message || "Login failed");
    }
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Admin sign in</h1>
      <input name="email" type="email" placeholder="Email" className="w-full rounded border p-2" />
      <input name="password" type="password" placeholder="Password" className="w-full rounded border p-2" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="rounded bg-black px-4 py-2 text-white w-full">Sign in</button>
    </form>
  );
}
