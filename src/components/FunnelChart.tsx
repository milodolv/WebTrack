"use client";

function formatStepLabel(step: string): string {
  if (step.startsWith("event:")) {
    const name = step.slice(6);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  if (step === "/" || step === "") return "Accueil";
  const clean = step.replace(/^\//, "");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function stepScale(people: number, maxPeople: number): number {
  if (maxPeople <= 0) return 0.12;
  if (people <= 0) return 0.08;
  return 0.12 + (people / maxPeople) * 0.88;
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

export function FunnelChart({ steps }: FunnelChartProps) {
  if (!steps.length) return null;

  const total = steps[0].people;
  const maxPeople = Math.max(...steps.map((s) => s.people), 1);

  return (
    <div className="select-none space-y-8">
      {/* Barres style Visitors.now — proportionnelles au volume */}
      <div className="space-y-3">
        {steps.map((step, i) => {
          const next = steps[i + 1];
          const drop = next ? step.people - next.people : 0;
          const widthPct = stepScale(step.people, maxPeople) * 100;

          return (
            <div key={step.step}>
              <div className="mb-1.5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{formatStepLabel(step.step)}</p>
                  <p className="font-mono text-[10px] text-trace-muted">{step.step}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums tracking-tight">
                    {step.people.toLocaleString("fr-FR")}
                  </p>
                  <p className="text-[11px] text-trace-muted">
                    {step.globalRate?.toFixed(0)}% du funnel
                    {i > 0 && step.rate > 0 && (
                      <span className="ml-1 text-emerald-400">· {step.rate.toFixed(0)}% conv.</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="relative h-10 overflow-hidden rounded-xl bg-white/[0.04]">
                <div
                  className="absolute inset-y-0 left-0 rounded-xl bg-gradient-to-r from-trace-accent to-[#9b8ff5] transition-all duration-700"
                  style={{
                    width: `${widthPct}%`,
                    opacity: step.people > 0 ? 0.85 : 0.15,
                  }}
                />
                {step.people > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 rounded-xl bg-white/10"
                    style={{ width: `${widthPct}%` }}
                  />
                )}
              </div>

              {drop > 0 && next && (
                <p className="mt-1 text-right text-[10px] text-red-400/80">
                  −{drop} vers {formatStepLabel(next.step)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Pipeline visuel compact */}
      <div className="flex items-end justify-center gap-2 overflow-x-auto pb-2 pt-4">
        {steps.map((step, i) => {
          const scale = stepScale(step.people, maxPeople);
          const size = Math.round(48 + scale * 56);

          return (
            <div key={step.step} className="flex items-end">
              <div className="flex flex-col items-center" style={{ width: size + 20 }}>
                <div
                  className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-trace-accent/30 to-trace-accent/5 font-bold text-white ring-1 ring-white/10 transition-all duration-700"
                  style={{ width: size, height: size, fontSize: Math.round(14 + scale * 12) }}
                >
                  {step.people}
                </div>
                <p className="mt-2 max-w-[90px] truncate text-center text-[10px] font-medium text-trace-muted">
                  {formatStepLabel(step.step)}
                </p>
              </div>
              {i < steps.length - 1 && (
                <svg width="24" height="12" viewBox="0 0 24 12" className="mb-6 shrink-0 text-white/20">
                  <path d="M0 6h18M14 2l6 4-6 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {total === 0 && (
        <p className="text-center text-sm text-trace-muted">
          Aucune donnée — le funnel se remplira dès l&apos;arrivée de visiteurs
        </p>
      )}
    </div>
  );
}
