"use client";

import { useState } from "react";
import { api, getToken } from "@/lib/api";

export default function InstituteDashboard() {
  const [form, setForm] = useState({
    instituteId: "",
    title: "",
    description: "",
    mrp: "",
    offerPrice: "",
    durationWeeks: "",
    mode: "offline",
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    const token = getToken();
    if (!token) {
      setErr("Please login first.");
      return;
    }

    try {
      setLoading(true);
      const body = {
        instituteId: form.instituteId,
        title: form.title,
        description: form.description || undefined,
        mrp: form.mrp ? Number(form.mrp) : undefined,
        offerPrice: form.offerPrice ? Number(form.offerPrice) : undefined,
        durationWeeks: form.durationWeeks ? Number(form.durationWeeks) : undefined,
        mode: form.mode,
      };

      const course = await api<any>("/v1/institute/courses", {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMsg(`Course created: ${course.title}`);
      setForm({
        instituteId: "",
        title: "",
        description: "",
        mrp: "",
        offerPrice: "",
        durationWeeks: "",
        mode: "offline",
      });
    } catch (e: any) {
      setErr(e?.message || "Failed to create course");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-xl font-semibold">Institute Dashboard</h1>
      <p className="mb-4 text-sm text-gray-600">Create a new course</p>

      {msg && (
        <div className="mb-3 rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="mb-3 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <form onSubmit={submit} className="grid gap-3 rounded-2xl border p-6 shadow-sm">
        <label className="text-sm">
          <span className="mb-1 block">Institute ID</span>
          <input
            className="w-full rounded-md border p-2"
            value={form.instituteId}
            onChange={(e) => setForm((f) => ({ ...f, instituteId: e.target.value }))}
            placeholder="paste an existing institute id"
            required
          />
        </label>

        <label className="text-sm">
          <span className="mb-1 block">Title</span>
          <input
            className="w-full rounded-md border p-2"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
        </label>

        <label className="text-sm">
          <span className="mb-1 block">Description</span>
          <textarea
            className="w-full rounded-md border p-2"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </label>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block">MRP</span>
            <input
              className="w-full rounded-md border p-2"
              type="number"
              min={0}
              value={form.mrp}
              onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Offer Price</span>
            <input
              className="w-full rounded-md border p-2"
              type="number"
              min={0}
              value={form.offerPrice}
              onChange={(e) => setForm((f) => ({ ...f, offerPrice: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Duration (weeks)</span>
            <input
              className="w-full rounded-md border p-2"
              type="number"
              min={0}
              value={form.durationWeeks}
              onChange={(e) =>
                setForm((f) => ({ ...f, durationWeeks: e.target.value }))
              }
            />
          </label>
        </div>

        <label className="text-sm">
          <span className="mb-1 block">Mode</span>
          <select
            className="w-full rounded-md border p-2"
            value={form.mode}
            onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
          >
            <option value="offline">offline</option>
            <option value="online">online</option>
            <option value="hybrid">hybrid</option>
          </select>
        </label>

        <button
          disabled={loading}
          className="mt-2 w-full rounded-md bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create course"}
        </button>
      </form>
    </main>
  );
}
