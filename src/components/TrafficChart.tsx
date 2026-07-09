"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { ChartTooltip } from "@/components/ChartTooltip";

interface TrafficChartProps {
  data: { label: string; value: number }[];
  revenueData?: { label: string; value: number }[];
  eventMarkers?: { label: string; amount: number; name: string }[];
}

export function TrafficChart({ data, revenueData, eventMarkers }: TrafficChartProps) {
  const merged = data.map((d) => {
    const rev = revenueData?.find((r) => r.label === d.label);
    return { ...d, revenue: rev?.value || 0 };
  });

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={merged} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trafficGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b6b7b" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#6b6b7b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C6FF0" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#7C6FF0" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fill: "#6b6b7b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="traffic"
            tick={{ fill: "#6b6b7b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={30}
          />
          <YAxis
            yAxisId="revenue"
            orientation="right"
            tick={{ fill: "#9b8ff5", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(124,111,240,0.3)" }} />
          <Area
            yAxisId="traffic"
            type="monotone"
            dataKey="value"
            name="Traffic"
            stroke="#a1a1aa"
            strokeWidth={2}
            fill="url(#trafficGrad)"
          />
          <Area
            yAxisId="revenue"
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#9b8ff5"
            strokeWidth={2}
            fill="url(#revenueGrad)"
          />
          {eventMarkers?.map((m, i) => (
            <ReferenceDot
              key={i}
              x={m.label}
              y={m.amount}
              yAxisId="revenue"
              r={6}
              fill="#34d399"
              stroke="#111118"
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
