"use client";

export default function MyEnquiriesPage() {
  // TODO: fetch /api/v1/student/enquiries
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">My Enquiries</h1>
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-600">No enquiries yet.</p>
      </div>
    </div>
  );
}
