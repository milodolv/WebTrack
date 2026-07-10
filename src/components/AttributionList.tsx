"use client";

import { ReferrerLogo } from "@/components/ReferrerLogo";

interface AttributionRow {
  name: string;
  people: number;
  conversions?: number;
}

interface AttributionListProps {
  title: string;
  subtitle?: string;
  rows: AttributionRow[];
  showLogo?: boolean;
}

export function AttributionList({ title, subtitle, rows, showLogo = false }: AttributionListProps) {
  const max = Math.max(...rows.map((r) => r.people), 1);

  return (
    <div className="glass-panel overflow-hidden">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-trace-muted">{subtitle}</p>}
      </div>
      <div className="divide-y divide-white/[0.04]">
        {rows.map((row) => {
          const pct = (row.people / max) * 100;
          const convRate = row.people && row.conversions != null
            ? ((row.conversions / row.people) * 100).toFixed(1)
            : null;

          return (
            <div
              key={row.name}
              className="group px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-3">
                {showLogo ? (
                  <ReferrerLogo name={row.name} size={32} />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.04] text-xs">
                    🌍
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate font-medium text-white">{row.name}</p>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-white">
                      {row.people.toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-trace-accent/80 to-[#9b8ff5] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {row.conversions != null && (
                    <p className="mt-1.5 text-[11px] text-trace-muted">
                      <span className="text-emerald-400">{row.conversions} conv.</span>
                      {convRate && ` · ${convRate}%`}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && (
          <p className="px-5 py-12 text-center text-sm text-trace-muted">Aucune donnée</p>
        )}
      </div>
    </div>
  );
}
