"use client";

import type { TooltipProps } from "recharts";
import { formatCurrency } from "@/lib/utils";

export function PieChartTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;

  const entry = payload[0];
  const name = entry.name || "";
  const color = entry.payload?.fill || entry.color || "#9b8ff5";
  const value = Number(entry.value ?? 0);

  return (
    <div className="rounded-xl border border-trace-accent/40 bg-[#111118] px-4 py-3 shadow-2xl">
      <div className="flex items-center justify-between gap-8">
        <span className="flex items-center gap-2 text-xs text-zinc-300">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {name}
        </span>
        <span className="text-sm font-bold" style={{ color }}>
          {formatCurrency(value)}
        </span>
      </div>
    </div>
  );
}
