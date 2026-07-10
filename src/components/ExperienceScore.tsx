"use client";

interface ExperienceScoreProps {
  score: number;
  grade: string;
  samples?: number;
  size?: "sm" | "lg";
}

export function ExperienceScore({ score, grade, samples, size = "lg" }: ExperienceScoreProps) {
  const radius = size === "lg" ? 54 : 36;
  const stroke = size === "lg" ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const dim = (radius + stroke) * 2;

  const color =
    score >= 90 ? "#34d399" : score >= 70 ? "#7C6FF0" : score >= 50 ? "#fbbf24" : "#f87171";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold ${size === "lg" ? "text-3xl" : "text-xl"}`}
            style={{ color }}
          >
            {grade}
          </span>
          <span className="text-[10px] text-trace-muted">{score}/100</span>
        </div>
      </div>
      {samples != null && (
        <p className="mt-2 text-xs text-trace-muted">{samples.toLocaleString("fr-FR")} mesures</p>
      )}
    </div>
  );
}

interface VitalCardProps {
  label: string;
  value: number;
  unit: string;
  status: "good" | "needs" | "poor";
  description: string;
}

const STATUS_STYLE = {
  good: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  needs: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  poor: "text-red-400 bg-red-500/10 border-red-500/20",
};

const STATUS_LABEL = { good: "Bon", needs: "À améliorer", poor: "Mauvais" };

export function VitalCard({ label, value, unit, status, description }: VitalCardProps) {
  return (
    <div className="glass-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {value.toLocaleString("fr-FR")}
            <span className="ml-1 text-sm font-normal text-trace-muted">{unit}</span>
          </p>
          <p className="mt-1 text-xs text-trace-muted">{description}</p>
        </div>
        <span
          className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-medium ${STATUS_STYLE[status]}`}
        >
          {STATUS_LABEL[status]}
        </span>
      </div>
    </div>
  );
}
