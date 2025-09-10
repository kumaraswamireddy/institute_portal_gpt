"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function ProfileOnboardingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const role = (params.get("role") as "student" | "institute_owner") ?? "student";
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Prefill full name from Google
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${api}/auth/me`, { credentials: "include" });
        if (!res.ok) return;
        const { user } = await res.json();
        if (user?.name && !fullName) setFullName(user.name);
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(formData: FormData) {
    setError(null);
    setSaving(true);

    const name = String(formData.get("fullName") ?? fullName ?? "");
    const phone = String(formData.get("mobile") ?? mobile ?? "");
    const inst  = String(formData.get("instituteName") ?? instituteName ?? "");

    // Required fields:
    if (role === "student") {
      if (!phone) { setError("Mobile number is required."); setSaving(false); return; }
    } else {
      if (!phone || !inst) { setError("Mobile number and Institute name are required."); setSaving(false); return; }
    }

    try {
      if (role === "student") {
        const resp = await fetch(`${api}/student/profile`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ fullName: name || undefined, mobileNo: phone }),
        });
        if (!resp.ok) {
          const j = await resp.json().catch(() => null);
          throw new Error(j?.error || "save_failed");
        }
        router.replace("/student/dashboard");
      } else {
        const resp = await fetch(`${api}/institute/profile`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            ownerFullName: name || undefined,
            ownerMobileNo: phone,
            instituteName: inst,
          }),
        });
        if (!resp.ok) {
          const j = await resp.json().catch(() => null);
          throw new Error(j?.error || "save_failed");
        }
        router.replace("/institute/dashboard");
      }
    } catch (e: any) {
      setError(e.message === "missing_fields"
        ? (role === "student" ? "Mobile number is required." : "Mobile number and Institute name are required.")
        : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-semibold">
        {role === "student" ? "Complete your student profile" : "Complete your institute owner profile"}
      </h1>

      <div className="space-y-2">
        <label className="block text-sm">Full name</label>
        <input
          name="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded border p-2"
          placeholder="Your full name"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm">
          Mobile number <span className="text-red-600">*</span>
        </label>
        <input
          name="mobile"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          className="w-full rounded border p-2"
          placeholder="e.g., 9xxxxxxxxx"
          required
          aria-required="true"
        />
      </div>

      {role === "institute_owner" && (
        <div className="space-y-2">
          <label className="block text-sm">
            Institute name <span className="text-red-600">*</span>
          </label>
          <input
            name="instituteName"
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            className="w-full rounded border p-2"
            placeholder="Your institute name"
            required
            aria-required="true"
          />
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={saving} className="rounded bg-black px-4 py-2 text-white">
        {saving ? "Saving..." : "Save & Continue"}
      </button>
    </form>
  );
}
