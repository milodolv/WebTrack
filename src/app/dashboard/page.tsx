"use client";

import { useState } from "react";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { TrafficChart } from "@/components/dashboard/TrafficChart";
import { VisitorRow } from "@/components/dashboard/VisitorRow";
import { SourceBar } from "@/components/dashboard/SourceBar";
import {
  MOCK_CHART_DATA,
  MOCK_METRICS,
  MOCK_SOURCES,
  MOCK_VISITORS,
} from "@/lib/mock-dashboard";

export default function DashboardPage() {
  const [siteId, setSiteId] = useState("1");
  const [periodId, setPeriodId] = useState("24h");

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
        <DashboardTopbar
          siteId={siteId}
          periodId={periodId}
          onSiteChange={setSiteId}
          onPeriodChange={setPeriodId}
        />

        {/* Metrics row */}
        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {MOCK_METRICS.map((m) => (
            <MetricCard
              key={m.label}
              label={m.label}
              value={m.value}
              delta={m.delta}
              dotColor={m.dotColor}
            />
          ))}
        </section>

        {/* Main chart — signature element */}
        <section className="card-surface mt-6 p-5 md:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight">
                Trafic & Revenue
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Dernières {periodId === "24h" ? "24 heures" : periodId}
              </p>
            </div>
            <div className="flex gap-5 text-xs text-muted">
              <span className="flex items-center gap-2">
                <span className="h-px w-4 bg-muted" />
                Traffic
              </span>
              <span className="flex items-center gap-2">
                <span className="h-px w-4 bg-accent-bright shadow-accent-glow" />
                Revenue
              </span>
            </div>
          </div>
          <TrafficChart data={MOCK_CHART_DATA} />
        </section>

        {/* Two panels */}
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card-surface overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-sm font-semibold">Visiteurs récents</h2>
              <p className="mt-0.5 text-xs text-muted">Activité des dernières 30 minutes</p>
            </div>
            <div className="py-1">
              {MOCK_VISITORS.map((v) => (
                <VisitorRow
                  key={v.id}
                  pseudonym={v.pseudonym}
                  avatarSeed={v.avatarSeed}
                  lastSeen={v.lastSeen}
                  revenue={v.revenue}
                />
              ))}
            </div>
          </div>

          <div className="card-surface overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-sm font-semibold">Sources de trafic</h2>
              <p className="mt-0.5 text-xs text-muted">Répartition sur la période</p>
            </div>
            <div className="py-1">
              {MOCK_SOURCES.map((s) => (
                <SourceBar
                  key={s.name}
                  name={s.name}
                  percentage={s.percentage}
                  visitors={s.visitors}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
