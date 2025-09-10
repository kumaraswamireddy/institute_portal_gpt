"use client";

import RequireRole from "@/components/auth/RequireRole";
import AppShell from "@/components/layout/AppShell";
import StudentSidebar from "./Sidebar";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="student">
      <AppShell>
        {/* same as institute container */}
        <div className="flex gap-6">
          <StudentSidebar />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </AppShell>
    </RequireRole>
  );
}
