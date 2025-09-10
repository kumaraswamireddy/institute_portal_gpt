"use client";

import { useEffect, useMemo, useState } from "react";

export default function StudentProfilePage() {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [initial, setInitial] = useState({ fullName: "", mobile: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/student/me`, { credentials: "include", cache: "no-store" });
        if (!r.ok) return;
        const { student } = await r.json();
        setFullName(student?.stu_full_name ?? "");
        setMobile(student?.stu_mobile_no ?? "");
        setEmail(student?.stu_email ?? "");
        setInitial({ fullName: student?.stu_full_name ?? "", mobile: student?.stu_mobile_no ?? "" });
      } catch {}
    })();
  }, [api]);

  const changed = useMemo(
    () => fullName !== initial.fullName || mobile !== initial.mobile,
    [fullName, mobile, initial]
  );

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!mobile.trim()) {
      setMsg("Mobile number is required.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${api}/student/profile`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: fullName || undefined,
          mobileNo: mobile,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || "save_failed");
      }
      setInitial({ fullName, mobile });
      setMsg("Saved!");
    } catch (e: any) {
      setMsg(e?.message === "missing_fields" ? "Mobile number is required." : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Profile</h1>

      <form onSubmit={onSave} className="grid gap-4 rounded-xl border bg-white p-5 shadow-sm lg:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="Your full name"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Mobile number <span className="text-red-600">*</span>
          </label>
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="e.g., 9xxxxxxxxx"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
          <input
            value={email}
            disabled
            className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[15px] text-slate-700"
          />
        </div>

        {msg && <p className="lg:col-span-2 text-sm text-slate-600">{msg}</p>}

        <div className="lg:col-span-2 flex justify-end gap-3">
          <button
            type="button"
            disabled={!changed || busy}
            onClick={() => {
              setFullName(initial.fullName);
              setMobile(initial.mobile);
              setMsg(null);
            }}
            className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !mobile.trim()}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
