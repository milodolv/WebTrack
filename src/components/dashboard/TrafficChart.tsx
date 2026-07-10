"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartPoint {
  hour: string;
  traffic: number;
  revenue: number;
}

interface TrafficChartProps {
  data: ChartPoint[];
}

function ChartTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-medium text-muted">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="font-mono tabular-nums" style={{ color: p.color }}>
          {p.name}: {p.value.toLocaleString("fr-FR")}
        </p>
      ))}
    </div>
  );
}

export function TrafficChart({ data }: TrafficChartProps) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8890A3" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#8890A3" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
            <filter id="revenueGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <XAxis
            dataKey="hour"
            tick={{ fill: "#8890A3", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="traffic"
            tick={{ fill: "#8890A3", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <YAxis
            yAxisId="revenue"
            orientation="right"
            tick={{ fill: "#60A5FA", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<ChartTooltipContent />} cursor={{ stroke: "rgba(59,130,246,0.2)" }} />
          <Area
            yAxisId="traffic"
            type="monotone"
            dataKey="traffic"
            name="Traffic"
            stroke="#8890A3"
            strokeWidth={1.5}
            fill="url(#trafficFill)"
            dot={false}
          />
          <Area
            yAxisId="revenue"
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#60A5FA"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            dot={false}
            style={{ filter: "url(#revenueGlow)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
