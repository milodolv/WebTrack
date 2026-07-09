"use client";

import type { TooltipProps } from "recharts";
import { formatCurrency } from "@/lib/utils";

const COLORS: Record<string, string> = {
  Traffic: "#a1a1aa",
  Revenue: "#9b8ff5",
  revenue: "#9b8ff5",
};

export function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-trace-accent/40 bg-[#111118] px-4 py-3 shadow-2xl backdrop-blur-sm">
      <p className="text-xs font-medium text-white">{label}</p>
      <div className="mt-2 space-y-1.5">
        {payload.map((entry) => {
          const name = entry.name || entry.dataKey?.toString() || "";
          const color = COLORS[name] || entry.color || "#9b8ff5";
          const value = entry.value ?? 0;
          const formatted =
            name.toLowerCase().includes("revenue") || entry.dataKey === "revenue"
              ? formatCurrency(Number(value))
              : Number(value).toLocaleString("fr-FR");

          return (
            <div key={name} className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-2 text-xs text-zinc-300">
                <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                {name}
              </span>
              <span className="text-sm font-bold" style={{ color }}>
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
