"use client";

import { useSites } from "./SitesProvider";
import { cn } from "@/lib/utils";

export function SiteSelector({ className }: { className?: string }) {
  const { sites, selectedSiteId, setSelectedSiteId, loading } = useSites();

  if (loading) {
    return (
      <div className={cn("h-9 w-40 animate-pulse rounded-lg bg-trace-border", className)} />
    );
  }

  return (
    <select
      value={selectedSiteId || ""}
      onChange={(e) => setSelectedSiteId(e.target.value)}
      className={cn(
        "rounded-lg border border-trace-border bg-trace-card px-3 py-2 text-sm text-trace-text outline-none focus:border-trace-blue",
        className
      )}
    >
      {sites.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}
