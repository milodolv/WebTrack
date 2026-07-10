interface SourceBarProps {
  name: string;
  percentage: number;
  visitors: number;
}

export function SourceBar({ name, percentage, visitors }: SourceBarProps) {
  return (
    <div className="px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-sm">{name}</span>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs text-muted tabular-nums">
            {visitors.toLocaleString("fr-FR")}
          </span>
          <span className="w-10 text-right font-mono text-xs font-medium tabular-nums text-accent-bright">
            {percentage}%
          </span>
        </div>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
