"use client";

import { cn, formatNumber, formatCurrency, formatDuration, formatPercent } from "@/lib/utils";

const ICONS: Record<string, string> = {
  People: "👥",
  Revenue: "💰",
  Views: "👁",
  CR: "📈",
  Bounced: "↩",
  Duration: "⏱",
};

interface MetricCardProps {
  label: string;
  value: number;
  change: number | null;
  format?: "number" | "currency" | "percent" | "duration";
  invertChange?: boolean;
  highlight?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  change,
  format = "number",
  invertChange,
  highlight,
  className,
}: MetricCardProps) {
  const formatted =
    format === "currency"
      ? formatCurrency(value)
      : format === "percent"
        ? formatPercent(value)
        : format === "duration"
          ? formatDuration(value)
          : formatNumber(value);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 transition-all hover:border-trace-accent/30",
        highlight
          ? "border-trace-accent/30 bg-gradient-to-br from-trace-accent/10 to-transparent glow-border"
          : "border-trace-border bg-trace-card",
        className
      )}
    >
      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-trace-accent/5 blur-2xl transition-all group-hover:bg-trace-accent/10" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="text-base opacity-60">{ICONS[label] || "◆"}</span>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-trace-muted">{label}</p>
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight">{formatted}</p>
        {change !== null && (
          <p
            className={cn(
              "mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
              (invertChange ? change <= 0 : change >= 0)
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            )}
          >
            {change >= 0 ? "↑" : "↓"} {Math.abs(change).toFixed(1)}%
          </p>
        )}
      </div>
    </div>
  );
}
