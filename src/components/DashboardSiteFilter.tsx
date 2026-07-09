"use client";

import { useSites } from "./SitesProvider";
import { cn } from "@/lib/utils";

interface DashboardSiteFilterProps {
  value: string;
  onChange: (siteId: string) => void;
  className?: string;
}

export function DashboardSiteFilter({ value, onChange, className }: DashboardSiteFilterProps) {
  const { sites, loading } = useSites();

  if (loading) {
    return <div className={cn("h-10 w-48 animate-pulse rounded-xl bg-trace-border", className)} />;
  }

  const selected = value === "all" ? null : sites.find((s) => s.id === value);

  return (
    <div className={cn("flex items-center gap-2 rounded-xl border border-trace-border bg-trace-card px-3 py-2", className)}>
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-trace-accent/20 text-xs font-bold text-trace-accent">
        {value === "all" ? "∑" : selected?.name?.[0] || "?"}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-sm font-medium outline-none"
      >
        <option value="all">Tous les sites ({sites.length})</option>
        {sites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <span className="text-trace-muted">▾</span>
    </div>
  );
}
