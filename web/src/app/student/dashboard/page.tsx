"use client";

import { useEffect, useState } from "react";

function StatCard({ title, value }: { title: string; value: number | string }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default function StudentDashboard() {
  const api = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${api}/student/me`, { credentials: "include", cache: "no-store" });
        if (r.ok) setStudent((await r.json()).student);
      } catch {}
    })();
  }, [api]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Student Dashboard</h1>
        <p className="text-sm text-slate-600">Quick overview of your activity.</p>
      </div>

      {/* Top info row — mirrors "Owner / Institute" cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* "Student" card */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-800">Student</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-12 w-12 overflow-hidden rounded-full ring-1 ring-slate-200">
              {student?.stu_profile_picture_url ? (
                <img src={student.stu_profile_picture_url} alt="" className="h-12 w-12 object-cover" />
              ) : (
                <div className="h-12 w-12 bg-slate-100" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm text-slate-900">{student?.stu_full_name ?? "—"}</p>
              <p className="truncate text-xs text-slate-500">{student?.stu_email ?? "—"}</p>
            </div>
          </div>
        </div>

        {/* "Account" card to parallel the Institute card */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-800">Account</p>
          <div className="mt-3 text-sm text-slate-700 space-y-1">
            <p>Mobile: {student?.stu_mobile_no ?? "—"}</p>
            <p>Status: Active</p>
          </div>
        </div>
      </div>

      {/* Stats row — same style/spacing as institute */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Enrolled Courses" value={0} />
        <StatCard title="Favorites" value={0} />
        <StatCard title="New Enquiries" value={0} />
        <StatCard title="Reviews" value={0} />
      </div>
    </div>
  );
}
