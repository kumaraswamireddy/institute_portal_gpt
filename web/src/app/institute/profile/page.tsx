"use client";

import { useEffect, useMemo, useState } from "react";

type FormState = {
  instituteName: string;
  tagline: string;
  about: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website: string;
};

const empty: FormState = {
  instituteName: "",
  tagline: "",
  about: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
  email: "",
  website: "",
};

export default function InstituteProfilePage() {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [form, setForm] = useState<FormState>(empty);
  const [initial, setInitial] = useState<FormState>(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // load current owner+institute
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/institute/me`, { credentials: "include", cache: "no-store" });
        if (!r.ok) return;
        const { owner, institute } = await r.json();
        const next: FormState = {
          instituteName: institute?.inst_name ?? "",
          tagline: "", // TODO: prefill from API when available
          about: "",
          address: "",
          city: "",
          state: "",
          pincode: "",
          phone: owner?.owner_mobile_no ?? "",
          email: owner?.owner_email ?? "",
          website: "",
        };
        setForm(next);
        setInitial(next);
      } catch {}
    })();
  }, [api]);

  const changed = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);

  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function onCancel() {
    setForm(initial);
    setMsg(null);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!form.instituteName.trim()) {
      setMsg("Institute name is required.");
      return;
    }

    setBusy(true);
    try {
      // Uses your existing endpoint; backend can ignore unknown fields until you add them.
      const res = await fetch(`${api}/institute/profile`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          // existing fields (supported today)
          instituteName: form.instituteName,
          ownerMobileNo: form.phone || undefined,

          // future fields (add to backend when ready)
          tagline: form.tagline || undefined,
          about: form.about || undefined,
          address: form.address || undefined,
          city: form.city || undefined,
          state: form.state || undefined,
          pincode: form.pincode || undefined,
          email: form.email || undefined,
          website: form.website || undefined,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || "save_failed");
      }
      setInitial(form);
      setMsg("Saved!");
    } catch (e: any) {
      setMsg(e?.message === "missing_fields" ? "Please fill required fields." : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-600">Institute Details</p>
      </div>

      <form
        onSubmit={onSave}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {/* Left column */}
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Institute Name</label>
              <input
                value={form.instituteName}
                onChange={(e) => set("instituteName", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="Your institute name"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">About</label>
              <textarea
                value={form.about}
                onChange={(e) => set("about", e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="Short description about your institute"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">City</label>
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="City"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Pincode</label>
              <input
                value={form.pincode}
                onChange={(e) => set("pincode", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="Postal code"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="contact@institute.com"
              />
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Tagline</label>
              <input
                value={form.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="Short tagline"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Address</label>
              <textarea
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="Street, area, landmark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">State</label>
              <input
                value={form.state}
                onChange={(e) => set("state", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="State"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="e.g., 9xxxxxxxxx"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Website</label>
              <input
                value={form.website}
                onChange={(e) => set("website", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                placeholder="https://…"
              />
            </div>
          </div>
        </div>

        {msg && <p className="mt-4 text-sm text-slate-600">{msg}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={!changed || busy}
            className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !form.instituteName.trim()}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
