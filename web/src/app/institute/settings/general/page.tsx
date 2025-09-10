"use client";

import { useEffect, useState } from "react";

export default function GeneralSettingsPage() {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";

  const [ownerFullName, setOwnerFullName] = useState("");
  const [ownerMobileNo, setOwnerMobileNo] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/institute/me`, { credentials: "include", cache: "no-store" });
        if (!r.ok) return;
        const { owner, institute } = await r.json();
        setOwnerFullName(owner?.owner_full_name ?? "");
        setOwnerMobileNo(owner?.owner_mobile_no ?? "");
        setInstituteName(institute?.inst_name ?? "");
      } catch {}
    })();
  }, [api]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!ownerMobileNo.trim() || !instituteName.trim()) {
      setMsg("Mobile number and Institute name are required.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${api}/institute/profile`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ownerFullName: ownerFullName || undefined,
          ownerMobileNo,
          instituteName,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || "save_failed");
      }
      setMsg("Saved!");
    } catch (e: any) {
      setMsg(e?.message === "missing_fields" ? "Mobile number and Institute name are required." : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">General Settings</h1>
      <p className="text-sm text-slate-600">Basic details about your institute.</p>

      <form onSubmit={onSave} className="mt-6 grid gap-5 rounded-xl border bg-white p-5 shadow-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Owner full name</label>
          <input
            value={ownerFullName}
            onChange={(e) => setOwnerFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="Owner full name"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Mobile number <span className="text-red-600">*</span>
          </label>
          <input
            value={ownerMobileNo}
            onChange={(e) => setOwnerMobileNo(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="e.g., 9xxxxxxxxx"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Institute name <span className="text-red-600">*</span>
          </label>
          <input
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="Your institute name"
          />
        </div>

        {msg && <p className="text-sm text-slate-600">{msg}</p>}

        <div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
