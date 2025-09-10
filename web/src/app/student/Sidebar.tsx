"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/student/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/student/profile",   label: "Profile",   icon: "👤" },
  { href: "/student/enquiries", label: "Enquiries", icon: "✉️" },
  { href: "/student/favorites", label: "Favorites", icon: "⭐" },
  { href: "/student/events",    label: "Events",    icon: "❓" },
  { href: "/student/settings",  label: "Settings",  icon: "⚙️" },
];

export default function StudentSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 h-[calc(100dvh-64px)] w-60 shrink-0 overflow-y-auto border-r bg-white/80 px-3 py-4">
      <nav className="space-y-1">
        {NAV.map((n) => {
          const active = pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                active
                  ? "bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-200"
                  : "text-slate-700 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-slate-200",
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
