"use client";

import { ReferrerLogo } from "@/components/ReferrerLogo";
import { formatCurrency } from "@/lib/utils";

interface AttributionRow {
  name: string;
  people: number;
  revenue?: number;
  conversions?: number;
}

interface RevenueAttributionListProps {
  title: string;
  subtitle?: string;
  rows: AttributionRow[];
}

export function RevenueAttributionList({ title, subtitle, rows }: RevenueAttributionListProps) {
  const maxRevenue = Math.max(...rows.map((r) => r.revenue || 0), 1);
  const maxPeople = Math.max(...rows.map((r) => r.people), 1);

  return (
    <div className="glass-panel overflow-hidden">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-trace-muted">{subtitle}</p>}
      </div>
      <div className="divide-y divide-white/[0.04]">
        {rows.map((row) => {
          const revPct = ((row.revenue || 0) / maxRevenue) * 100;
          const peoplePct = (row.people / maxPeople) * 100;
          const convRate =
            row.people && row.conversions != null
              ? ((row.conversions / row.people) * 100).toFixed(1)
              : null;

          return (
            <div
              key={row.name}
              className="group px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-3">
                <ReferrerLogo name={row.name} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate font-medium text-white">{row.name}</p>
                    <div className="flex shrink-0 items-center gap-3 text-sm">
                      <span className="tabular-nums text-trace-muted">
                        {row.people.toLocaleString("fr-FR")}
                      </span>
                      <span className="font-semibold tabular-nums text-emerald-400">
                        {formatCurrency(row.revenue || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500/70 to-emerald-400 transition-all duration-500"
                        style={{ width: `${revPct}%` }}
                      />
                    </div>
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-trace-accent/60 transition-all duration-500"
                        style={{ width: `${peoplePct}%` }}
                      />
                    </div>
                  </div>
                  {row.conversions != null && (
                    <p className="mt-1.5 text-[11px] text-trace-muted">
                      <span className="text-emerald-400">{row.conversions} ventes</span>
                      {convRate && ` · ${convRate}% conv.`}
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
