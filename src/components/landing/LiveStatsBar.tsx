"use client";

import { useEffect, useState } from "react";
import { MOCK_LIVE_STATS } from "@/lib/mock-dashboard";

function jitter(base: number, range: number) {
  return base + Math.round((Math.random() - 0.5) * range);
}

interface StatItem {
  label: string;
  value: string;
  suffix?: string;
}

export function LiveStatsBar() {
  const [stats, setStats] = useState<StatItem[]>([
    { label: "Visiteurs actifs", value: String(MOCK_LIVE_STATS.activeVisitors) },
    { label: "Événements / min", value: String(MOCK_LIVE_STATS.eventsPerMin) },
    { label: "Latence collecte", value: String(MOCK_LIVE_STATS.collectLatency), suffix: "ms" },
    { label: "Sites connectés", value: String(MOCK_LIVE_STATS.connectedSites) },
  ]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const interval = setInterval(() => {
      setStats([
        {
          label: "Visiteurs actifs",
          value: String(jitter(MOCK_LIVE_STATS.activeVisitors, 8)),
        },
        {
          label: "Événements / min",
          value: String(jitter(MOCK_LIVE_STATS.eventsPerMin, 60)),
        },
        {
          label: "Latence collecte",
          value: String(jitter(MOCK_LIVE_STATS.collectLatency, 4)),
          suffix: "ms",
        },
        {
          label: "Sites connectés",
          value: String(MOCK_LIVE_STATS.connectedSites),
        },
      ]);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto mt-16 max-w-4xl border-y border-border px-6 py-5">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center md:text-left">
            <p className="text-xs text-muted">{stat.label}</p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums text-foreground">
              {stat.value}
              {stat.suffix && (
                <span className="ml-0.5 text-sm text-muted">{stat.suffix}</span>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
