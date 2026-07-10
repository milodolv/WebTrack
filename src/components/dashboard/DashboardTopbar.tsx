"use client";

import Link from "next/link";
import { MOCK_PERIODS, MOCK_SITES } from "@/lib/mock-dashboard";

interface DashboardTopbarProps {
  siteId: string;
  periodId: string;
  onSiteChange: (id: string) => void;
  onPeriodChange: (id: string) => void;
}

export function DashboardTopbar({
  siteId,
  periodId,
  onSiteChange,
  onPeriodChange,
}: DashboardTopbarProps) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-border pb-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M10 3L5 8l5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Retour
      </Link>

      <div className="hidden h-5 w-px bg-border sm:block" />

      <select
        value={siteId}
        onChange={(e) => onSiteChange(e.target.value)}
        aria-label="Sélectionner un site"
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors hover:border-accent/30"
      >
        {MOCK_SITES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        value={periodId}
        onChange={(e) => onPeriodChange(e.target.value)}
        aria-label="Sélectionner une période"
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors hover:border-accent/30"
      >
        {MOCK_PERIODS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs text-muted sm:inline">Admin</span>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card font-display text-xs font-semibold text-accent-bright"
          aria-label="Avatar utilisateur"
        >
          WT
        </div>
      </div>
    </header>
  );
}
