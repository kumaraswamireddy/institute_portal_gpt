"use client";

import { useEffect, useState } from "react";

export default function InstituteDashboard() {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [data, setData] = useState<{ owner?: any; institute?: any } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/institute/me`, { credentials: "include", cache: "no-store" });
        if (r.ok) setData(await r.json());
      } catch {}
    })();
  }, [api]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Institute Dashboard</h1>
        <p className="text-sm text-slate-600">Quick overview of your institute.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Owner</h2>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-100 ring-1 ring-slate-200 overflow-hidden">
              {data?.owner?.owner_profile_picture_url ? (
                <img
                  alt=""
                  className="h-10 w-10 object-cover"
                  src={data.owner.owner_profile_picture_url}
                />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm text-slate-900">
                {data?.owner?.owner_full_name ?? "—"}
              </p>
              <p className="truncate text-xs text-slate-500">{data?.owner?.owner_email ?? "—"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Institute</h2>
          <p className="mt-3 text-sm text-slate-700">{data?.institute?.inst_name ?? "—"}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {["Total Students", "Active Courses", "New Enquiries", "Reviews"].map((t, i) => (
          <div key={t} className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">{t}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{[0, 0, 0, 0][i]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
