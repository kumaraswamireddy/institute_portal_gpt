"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CourseNewPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!title.trim()) return setMsg("Title is required.");
    setBusy(true);
    try {
      // TODO: POST /api/v1/institute/courses
      await new Promise((r) => setTimeout(r, 500));
      router.replace("/institute/courses");
    } catch {
      setMsg("Could not create course.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">New Course</h1>
      <form onSubmit={onCreate} className="mt-5 grid gap-4 rounded-xl border bg-white p-5 shadow-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="Course title"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Description</label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            placeholder="What students will learn"
          />
        </div>
        {msg && <p className="text-sm text-slate-600">{msg}</p>}
        <div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Creating..." : "Create course"}
          </button>
        </div>
      </form>
    </div>
  );
}
