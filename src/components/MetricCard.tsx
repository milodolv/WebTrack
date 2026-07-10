"use client";

import { cn, formatNumber, formatCurrency, formatDuration, formatPercent } from "@/lib/utils";

const ICONS: Record<string, React.ReactNode> = {
  People: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" strokeLinecap="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
    </svg>
  ),
  Revenue: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Views: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  CR: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M3 3v18h18M7 16l4-4 4 4 5-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Bounced: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M9 14 4 9l5-5M20 20v-6a4 4 0 0 0-4-4H5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Duration: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" strokeLinecap="round" />
    </svg>
  ),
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

  const positive = invertChange ? change !== null && change <= 0 : change !== null && change >= 0;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
        highlight
          ? "border-trace-accent/25 bg-gradient-to-br from-trace-accent/15 via-trace-card/90 to-trace-card/60 glow-border"
          : "border-white/[0.06] bg-trace-card/60 hover:border-trace-accent/20 hover:bg-trace-card/80",
        className
      )}
    >
      <div
        className={cn(
          "absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl transition-opacity duration-300",
          highlight ? "bg-trace-accent/20 opacity-100" : "bg-trace-accent/10 opacity-0 group-hover:opacity-100"
        )}
      />
      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-trace-accent/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-xl",
              highlight ? "bg-trace-accent/25 text-[#c4b8ff]" : "bg-white/[0.04] text-trace-muted group-hover:text-trace-accent"
            )}
          >
            {ICONS[label] || "◆"}
          </div>
          {change !== null && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                positive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
              )}
            >
              {change >= 0 ? "↑" : "↓"} {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-trace-muted">{label}</p>
        <p
          className={cn(
            "mt-1 text-2xl font-bold tracking-tight md:text-[1.65rem]",
            highlight && "text-gradient"
          )}
        >
          {formatted}
        </p>
      </div>
    </div>
  );
}
