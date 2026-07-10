const GRADIENTS = [
  "linear-gradient(135deg, #1e3a5f 0%, #3B82F6 100%)",
  "linear-gradient(135deg, #1a2744 0%, #6366F1 100%)",
  "linear-gradient(135deg, #0f2027 0%, #2563EB 100%)",
  "linear-gradient(135deg, #1e293b 0%, #0EA5E9 100%)",
  "linear-gradient(135deg, #172554 0%, #60A5FA 100%)",
  "linear-gradient(135deg, #0c1929 0%, #818CF8 100%)",
];

interface VisitorRowProps {
  pseudonym: string;
  avatarSeed: number;
  lastSeen: string;
  revenue?: number;
}

export function VisitorRow({ pseudonym, avatarSeed, lastSeen, revenue }: VisitorRowProps) {
  const gradient = GRADIENTS[avatarSeed % GRADIENTS.length];

  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.02]">
      <div
        className="h-8 w-8 shrink-0 rounded-full"
        style={{ background: gradient }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{pseudonym}</p>
        <p className="font-mono text-xs text-muted">{lastSeen}</p>
      </div>
      {revenue != null && revenue > 0 ? (
        <span className="shrink-0 font-mono text-xs font-medium text-positive">
          €{revenue}
        </span>
      ) : (
        <span className="shrink-0 font-mono text-xs text-muted">—</span>
      )}
    </div>
  );
}
