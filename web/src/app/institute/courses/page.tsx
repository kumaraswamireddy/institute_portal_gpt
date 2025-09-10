"use client";

import Link from "next/link";

export default function CoursesPage() {
  // TODO: fetch from /api/v1/institute/courses (when available)
  const courses: Array<{ id: string; title: string }> = []; // stub

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Courses</h1>
          <p className="text-sm text-slate-600">Create and manage courses.</p>
        </div>
        <Link
          href="/institute/courses/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          New course
        </Link>
      </div>

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        {courses.length === 0 ? (
          <p className="text-sm text-slate-600">No courses yet. Click “New course” to create one.</p>
        ) : (
          <ul className="divide-y">
            {courses.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{c.title}</p>
                </div>
                <Link
                  href={`/institute/courses/${c.id}/edit`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
