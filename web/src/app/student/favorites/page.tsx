"use client";

export default function FavoritesPage() {
  // TODO: fetch /api/v1/student/favorites
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Favorites</h1>
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-600">No favorites yet.</p>
      </div>
    </div>
  );
}
