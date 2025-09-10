"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/institute/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/institute/profile", label: "Profile", icon: "👤" },
  { href: "/institute/courses", label: "Courses", icon: "📚" },
  { href: "/institute/students", label: "Students", icon: "👥" },
  { href: "/institute/enquiries", label: "Enquiries", icon: "✉️" },
  { href: "/institute/reviews", label: "Reviews", icon: "⭐" },
  { href: "/institute/qna", label: "Q&A", icon: "❓" },
  { href: "/institute/transactions", label: "Transactions", icon: "💳" },
  { href: "/institute/settings/general", label: "Settings", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 h-[calc(100dvh-64px)] w-60 shrink-0 overflow-y-auto border-r bg-white/80 px-3 py-4">
      <nav className="space-y-1">
        {nav.map((n) => {
          const active = pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={[
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-indigo-50 font-semibold text-indigo-700"
                  : "text-slate-700 hover:bg-slate-50",
              ].join(" ")}
            >
              <span className="text-base">{n.icon}</span>
              <span className="truncate">{n.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
