"use client";

import RequireRole from "@/components/auth/RequireRole";
import AppShell from "@/components/layout/AppShell";
import Sidebar from "./Sidebar";

export default function InstituteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="institute_owner">
      <AppShell>
        <div className="flex gap-6">
          <Sidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </AppShell>
    </RequireRole>
  );
}
