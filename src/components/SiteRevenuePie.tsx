"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { PieChartTooltip } from "@/components/PieChartTooltip";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#7C6FF0", "#34d399", "#f472b6", "#38bdf8", "#fbbf24", "#fb923c", "#a78bfa", "#2dd4bf"];

interface SiteRevenuePieProps {
  data: { name: string; revenue: number }[];
}

export function SiteRevenuePie({ data }: SiteRevenuePieProps) {
  const filtered = data.filter((d) => d.revenue > 0);
  const total = filtered.reduce((s, d) => s + d.revenue, 0);

  if (!filtered.length) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-trace-muted">
        Aucun revenue sur cette période
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filtered}
            dataKey="revenue"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            strokeWidth={0}
          >
            {filtered.map((entry, i) => (
              <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<PieChartTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-trace-muted">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: -24 }}>
        <p className="text-lg font-bold text-white">{formatCurrency(total)}</p>
        <p className="text-[10px] text-trace-muted">total</p>
      </div>
    </div>
  );
}
