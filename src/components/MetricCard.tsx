"use client";

import { cn, formatNumber, formatCurrency, formatDuration, formatPercent } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: number;
  change: number | null;
  format?: "number" | "currency" | "percent" | "duration";
  className?: string;
}

export function MetricCard({ label, value, change, format = "number", className }: MetricCardProps) {
  const formatted =
    format === "currency"
      ? formatCurrency(value)
      : format === "percent"
        ? formatPercent(value)
        : format === "duration"
          ? formatDuration(value)
          : formatNumber(value);

  return (
    <div className={cn("card p-4", className)}>
      <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-trace-text">{formatted}</p>
      {change !== null && (
        <p
          className={cn(
            "mt-1 text-xs font-medium",
            change >= 0 ? "text-emerald-400" : "text-red-400"
          )}
        >
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}% vs période préc.
        </p>
      )}
    </div>
  );
}
