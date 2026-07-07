"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SiteSelector } from "./SiteSelector";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/funnel", label: "Funnel" },
  { href: "/realtime", label: "Realtime" },
  { href: "/settings", label: "Settings" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-trace-border bg-trace-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-lg font-bold text-gradient">
            Trace
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  pathname.startsWith(item.href)
                    ? "bg-trace-border text-trace-text"
                    : "text-trace-muted hover:text-trace-text"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <SiteSelector />
          <button
            onClick={async () => {
              await fetch("/api/auth/login", { method: "DELETE" });
              window.location.href = "/login";
            }}
            className="text-xs text-trace-muted hover:text-trace-text"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
