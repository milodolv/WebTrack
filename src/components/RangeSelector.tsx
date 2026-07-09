"use client";

import { cn, type DateRange } from "@/lib/utils";

const RANGES: { value: DateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
];

interface RangeSelectorProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

export function RangeSelector({ value, onChange, className }: RangeSelectorProps) {
  return (
    <div className={cn("flex gap-1 rounded-lg border border-trace-border bg-trace-card p-1", className)}>
      {RANGES.map((r) => (
        <button
          key={r.value}
          onClick={() => onChange(r.value)}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            value === r.value
              ? "bg-trace-accent text-white"
              : "text-trace-muted hover:text-trace-text"
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
