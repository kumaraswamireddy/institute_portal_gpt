"use client";

export default function TransactionsPage() {
  // TODO: fetch transactions
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold text-slate-900">Transactions</h1>
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-600 shadow-sm">
        No transactions yet. Once payments are integrated, records will show here.
      </div>
    </div>
  );
}
