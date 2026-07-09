"use client";

import Link from "next/link";
import { useSites } from "./SitesProvider";
import { cn } from "@/lib/utils";

export function SiteSelector({ className }: { className?: string }) {
  const { sites, selectedSiteId, setSelectedSiteId, loading } = useSites();
  const selected = sites.find((s) => s.id === selectedSiteId);

  if (loading) {
    return (
      <div className={cn("h-9 w-44 animate-pulse rounded-xl bg-trace-border", className)} />
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center gap-2 rounded-xl border border-trace-border bg-trace-card px-3 py-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-trace-accent/20 text-xs font-bold text-trace-accent">
          {selected?.name?.[0] || "?"}
        </div>
        <select
          value={selectedSiteId || ""}
          onChange={(e) => setSelectedSiteId(e.target.value)}
          className="bg-transparent text-sm outline-none"
        >
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <span className="text-trace-muted">▾</span>
      </div>
      <Link
        href="/settings"
        className="rounded-xl border border-trace-border px-3 py-2 text-xs text-trace-muted hover:border-trace-accent/40 hover:text-trace-text"
      >
        + Site
      </Link>
    </div>
  );
}
