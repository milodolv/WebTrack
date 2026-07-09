"use client";

const STEP_META: Record<string, { icon: string; color: string; bg: string }> = {
  signup: { icon: "✦", color: "#b4a8ff", bg: "rgba(155,143,245,0.18)" },
  pricing: { icon: "◎", color: "#7C6FF0", bg: "rgba(124,111,240,0.15)" },
  purchase: { icon: "✓", color: "#5eead4", bg: "rgba(52,211,153,0.15)" },
  achat: { icon: "✓", color: "#5eead4", bg: "rgba(52,211,153,0.15)" },
  accueil: { icon: "⌂", color: "#a1a1aa", bg: "rgba(161,161,170,0.12)" },
};

function formatStepLabel(step: string): string {
  if (step.startsWith("event:")) {
    const name = step.slice(6);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  if (step === "/" || step === "") return "Accueil";
  const clean = step.replace(/^\//, "");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function getMeta(step: string) {
  const key = formatStepLabel(step).toLowerCase();
  return STEP_META[key] || { icon: "→", color: "#9b8ff5", bg: "rgba(124,111,240,0.12)" };
}

/** Taille proportionnelle au nombre d'utilisateurs (0 → min, max → imposant) */
function stepScale(people: number, maxPeople: number): number {
  if (maxPeople <= 0) return 0.4;
  if (people <= 0) return 0.38;
  return 0.42 + (people / maxPeople) * 0.58;
}

interface FunnelStep {
  step: string;
  people: number;
  rate: number;
  dropoff?: number;
  dropoffRate?: number;
  globalRate?: number;
}

interface FunnelChartProps {
  steps: FunnelStep[];
}

function Connector({ drop, dropPct }: { drop: number; dropPct: number }) {
  return (
    <div className="flex w-12 shrink-0 flex-col items-center justify-center">
      <svg width="40" height="20" viewBox="0 0 40 20" className="text-trace-accent/40">
        <path
          d="M2 10 H30 M26 6 L32 10 L26 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      {drop > 0 && (
        <span className="mt-1 rounded-md bg-red-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-red-400">
          −{drop}
        </span>
      )}
    </div>
  );
}

export function FunnelChart({ steps }: FunnelChartProps) {
  if (!steps.length) return null;

  const total = steps[0].people;
  const n = steps.length;
  const maxPeople = Math.max(...steps.map((s) => s.people), 1);

  return (
    <div className="select-none space-y-8">
      {/* Légende */}
      <p className="text-center text-[11px] text-trace-muted">
        Taille des blocs ∝ nombre d&apos;utilisateurs à chaque étape
      </p>

      {/* Pipeline — taille pilotée par les données */}
      <div className="flex items-end justify-center gap-0 overflow-x-auto px-2 pb-4">
        {steps.map((step, i) => {
          const meta = getMeta(step.step);
          const next = steps[i + 1];
          const drop = next ? step.people - next.people : 0;
          const dropPct = step.people ? (drop / step.people) * 100 : 0;
          const scale = stepScale(step.people, maxPeople);

          const blockW = Math.round(90 + scale * 130);
          const blockH = Math.round(70 + scale * 110);
          const iconSize = Math.round(36 + scale * 24);
          const numSize = Math.round(22 + scale * 26);
          const glow = Math.round(scale * 40);

          return (
            <div key={step.step} className="flex items-end">
              <div className="flex flex-col items-center transition-all duration-700" style={{ width: blockW }}>
                {/* Icône — plus grande si plus d'utilisateurs */}
                <div
                  className="mb-2 flex items-center justify-center rounded-2xl border font-bold transition-all duration-700"
                  style={{
                    width: iconSize,
                    height: iconSize,
                    fontSize: Math.round(14 + scale * 10),
                    background: meta.bg,
                    borderColor: `${meta.color}${scale > 0.6 ? "66" : "33"}`,
                    color: meta.color,
                    boxShadow: `0 0 ${glow}px ${meta.color}44`,
                  }}
                >
                  {meta.icon}
                </div>

                {/* Bloc principal */}
                <div
                  className="relative w-full overflow-hidden rounded-2xl border transition-all duration-700"
                  style={{
                    height: blockH,
                    borderColor: `${meta.color}${Math.round(scale * 80).toString(16).padStart(2, "0")}`,
                    borderWidth: scale > 0.7 ? 2 : 1,
                    background: `linear-gradient(180deg, ${meta.bg} 0%, rgba(8,6,16,0.85) 100%)`,
                    boxShadow:
                      step.people > 0
                        ? `0 ${Math.round(scale * 16)}px ${Math.round(scale * 32)}px ${meta.color}22`
                        : "none",
                  }}
                >
                  {step.people > 0 && (
                    <div
                      className="absolute inset-x-0 bottom-0 transition-all duration-700"
                      style={{
                        height: `${Math.max((step.people / maxPeople) * 100, 12)}%`,
                        background: `linear-gradient(0deg, ${meta.color}66 0%, transparent 100%)`,
                      }}
                    />
                  )}
                  <div className="relative flex h-full flex-col items-center justify-center px-2">
                    <span
                      className="font-bold leading-none text-white transition-all duration-700"
                      style={{ fontSize: numSize }}
                    >
                      {step.people}
                    </span>
                    <span className="mt-1 text-[10px] font-medium text-trace-accent">
                      {step.globalRate?.toFixed(0)}%
                    </span>
                  </div>
                </div>

                <p
                  className="mt-2 text-center font-semibold text-white transition-all duration-700"
                  style={{ fontSize: Math.round(11 + scale * 4) }}
                >
                  {formatStepLabel(step.step)}
                </p>
                <p className="font-mono text-[9px] text-trace-muted">{step.step}</p>
                {i > 0 && step.rate > 0 && (
                  <p className="mt-0.5 text-[9px] text-emerald-400">{step.rate.toFixed(0)}% conv.</p>
                )}
              </div>

              {next && <Connector drop={drop} dropPct={dropPct} />}
            </div>
          );
        })}
      </div>

      {/* Échelle visuelle */}
      <div className="mx-auto flex max-w-md items-center justify-center gap-3 text-[10px] text-trace-muted">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-trace-accent/20" />
          <span>Peu</span>
        </div>
        <div className="h-px flex-1 bg-trace-border" />
        <div className="flex items-center gap-1.5">
          <div className="h-6 w-6 rounded bg-trace-accent/40" />
          <span>Beaucoup</span>
        </div>
      </div>

      {/* Barre proportionnelle */}
      <div className="mx-auto flex h-4 max-w-2xl overflow-hidden rounded-full bg-trace-border/30">
        {steps.map((step) => {
          const meta = getMeta(step.step);
          const share = maxPeople > 0 ? (step.people / maxPeople) * 100 : 100 / n;
          return (
            <div
              key={step.step}
              className="h-full transition-all duration-700"
              style={{
                width: `${Math.max(share, step.people > 0 ? 8 : 4)}%`,
                background: meta.color,
                opacity: 0.3 + (step.people / maxPeople) * 0.7,
              }}
              title={`${formatStepLabel(step.step)}: ${step.people}`}
            />
          );
        })}
      </div>

      {/* Cartes */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {steps.map((step) => {
          const meta = getMeta(step.step);
          const scale = stepScale(step.people, maxPeople);

          return (
            <div
              key={step.step}
              className="rounded-xl border border-trace-border/50 bg-trace-card/40 p-4 transition-all duration-700"
              style={{
                borderColor: step.people > 0 ? `${meta.color}33` : undefined,
                transform: `scale(${0.92 + scale * 0.08})`,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex items-center justify-center rounded-lg"
                  style={{
                    width: 28 + scale * 8,
                    height: 28 + scale * 8,
                    background: meta.bg,
                    color: meta.color,
                    fontSize: 12 + scale * 4,
                  }}
                >
                  {meta.icon}
                </span>
                <p className="text-sm font-semibold">{formatStepLabel(step.step)}</p>
              </div>
              <p
                className="mt-3 font-bold"
                style={{ fontSize: Math.round(20 + scale * 16) }}
              >
                {step.people}
              </p>
              <p className="text-[10px] text-trace-muted">
                {step.globalRate?.toFixed(1)}% du funnel
              </p>
            </div>
          );
        })}
      </div>

      {total === 0 && (
        <p className="text-center text-sm text-trace-muted">
          Aucune donnée — les blocs restent petits jusqu&apos;à l&apos;arrivée de visiteurs
        </p>
      )}
    </div>
  );
}
