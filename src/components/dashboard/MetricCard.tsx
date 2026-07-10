"use client";

interface MetricCardProps {
  label: string;
  value: string;
  delta: number | null;
  dotColor: string;
}

export function MetricCard({ label, value, delta, dotColor }: MetricCardProps) {
  const deltaColor =
    delta == null
      ? "text-muted"
      : delta > 0
        ? "text-positive"
        : delta < 0
          ? "text-negative"
          : "text-muted";

  const deltaLabel =
    delta == null ? "—" : `${delta > 0 ? "+" : ""}${delta}%`;

  return (
    <div className="card-surface px-4 py-3.5">
      <div className="flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <span className="text-xs text-muted">{label}</span>
      </div>
      <p className="mt-2 font-mono text-lg font-medium tabular-nums tracking-tight">
        {value}
      </p>
      <p className={`mt-0.5 font-mono text-xs tabular-nums ${deltaColor}`}>
        {deltaLabel}
      </p>
    </div>
  );
}
