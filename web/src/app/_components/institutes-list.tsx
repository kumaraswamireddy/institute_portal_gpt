"use client";

import { useEffect, useState } from "react";
import { api } from "@/src/lib/api";

type Institute = {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  status: string;
};

type ListResponse = {
  items: Institute[];
  total: number;
  page: number;
  size: number;
};

export default function InstitutesList() {
  const [items, setItems] = useState<Institute[]>([]);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load(p = 1) {
    setLoading(true);
    setErr(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(p));
      params.set("size", String(size));
      if (q) params.set("q", q);
      if (city) params.set("city", city);

      const res = await api<ListResponse>(`/v1/public/institutes?${params}`);
      setItems(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (e: any) {
      setErr(e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalPages = Math.max(1, Math.ceil(total / size));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input
          className="w-60 rounded-md border p-2"
          placeholder="Search by name…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          className="w-48 rounded-md border p-2"
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button
          onClick={() => load(1)}
          className="rounded-md bg-black px-4 py-2 text-white"
        >
          Search
        </button>
      </div>

      {err && (
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((it) => (
          <article key={it.id} className="rounded-xl border p-4 shadow-sm">
            <h3 className="font-medium">{it.name}</h3>
            <p className="text-sm text-gray-600">
              {it.city || "—"}, {it.state || ""}
            </p>
            <p className="mt-1 inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs">
              {it.status}
            </p>
          </article>
        ))}
        {items.length === 0 && !loading && (
          <p className="text-sm text-gray-600">No results</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => load(Math.max(1, page - 1))}
          disabled={page <= 1 || loading}
          className="rounded-md border px-3 py-1 disabled:opacity-50"
        >
          Prev
        </button>
        <span className="text-sm text-gray-600">
          Page {page} / {totalPages}
        </span>
        <button
          onClick={() => load(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || loading}
          className="rounded-md border px-3 py-1 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </section>
  );
}
