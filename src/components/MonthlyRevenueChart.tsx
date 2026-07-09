"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ChartTooltip } from "@/components/ChartTooltip";

interface MonthlyRevenueChartProps {
  data: { month: string; revenue: number; sites?: number }[];
}

export function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
  const max = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="monthBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9b8ff5" />
              <stop offset="100%" stopColor="#7C6FF0" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            tick={{ fill: "#6b6b7b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6b6b7b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={45}
            tickFormatter={(v) => `${v}€`}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(124,111,240,0.08)" }} />
          <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.revenue === max && entry.revenue > 0 ? "#9b8ff5" : "url(#monthBar)"}
                opacity={entry.revenue > 0 ? 1 : 0.3}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
