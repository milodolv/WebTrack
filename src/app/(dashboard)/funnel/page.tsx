"use client";

import { useEffect, useState, useCallback } from "react";
import { useSites } from "@/components/SitesProvider";
import { DateRangePicker } from "@/components/DateRangePicker";
import { FunnelChart } from "@/components/FunnelChart";
import { AttributionList } from "@/components/AttributionList";
import { type PeriodSelection, formatPercent } from "@/lib/utils";

interface FunnelStep {
  step: string;
  people: number;
  rate: number;
  dropoff: number;
  dropoffRate: number;
  globalRate: number;
}

interface FunnelData {
  steps: FunnelStep[];
  totalPeople: number;
  globalConversion: number;
  referrers: { name: string; people: number; conversions: number }[];
  countries: { name: string; people: number; conversions: number }[];
}

export default function FunnelPage() {
  const { selectedSiteId } = useSites();
  const [period, setPeriod] = useState<PeriodSelection>({ range: "7d" });
  const [steps, setSteps] = useState("event:Signup,/pricing,event:Purchase");
  const [data, setData] = useState<FunnelData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadFunnel = useCallback(() => {
    if (!selectedSiteId) return;
    setLoading(true);
    const params = new URLSearchParams({
      siteId: selectedSiteId,
      range: period.range,
      steps,
    });
    if (period.range === "custom" && period.start && period.end) {
      params.set("start", period.start);
      params.set("end", period.end);
    }
    fetch(`/api/funnel?${params}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [selectedSiteId, period, steps]);

  useEffect(() => {
    loadFunnel();
  }, [loadFunnel]);

  return (
    <div className="space-y-8 pb-6">
      {/* Hero — style Visitors.now Funnels */}
      <section className="glass-panel relative overflow-hidden p-6 md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-trace-accent/15 blur-[80px]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="section-label">Funnel analysis</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              <span className="text-gradient">Funnel</span>
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-trace-muted">
              Découvrez quelles sources et étapes transforment le plus de visiteurs en clients.
            </p>
          </div>
          <DateRangePicker value={period} onChange={setPeriod} />
        </div>
      </section>

      {/* Config étapes */}
      <section className="glass-panel p-5">
        <label className="mb-2 block text-xs font-medium text-trace-muted">
          Étapes du parcours (paths ou event:Nom)
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            className="min-w-[240px] flex-1 rounded-xl border border-white/[0.08] bg-black/20 px-4 py-2.5 text-sm outline-none transition-colors focus:border-trace-accent/50"
            placeholder="event:Signup,/pricing,event:Purchase"
          />
          <button
            onClick={loadFunnel}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            Appliquer
          </button>
        </div>
      </section>

      {loading || !data ? (
        <div className="glass-panel h-96 animate-pulse" />
      ) : (
        <>
          {/* KPIs compacts */}
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: "People", value: data.totalPeople.toLocaleString("fr-FR") },
              { label: "Conversion", value: formatPercent(data.globalConversion), accent: true },
              { label: "Étapes", value: String(data.steps.length) },
              { label: "Convertis", value: String(data.steps[data.steps.length - 1]?.people || 0) },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-panel p-5">
                <p className="text-xs text-trace-muted">{kpi.label}</p>
                <p className={`mt-1 text-2xl font-bold tracking-tight ${kpi.accent ? "text-gradient" : ""}`}>
                  {kpi.value}
                </p>
              </div>
            ))}
          </section>

          {/* Funnel principal */}
          <section className="glass-panel p-6 md:p-8">
            <div className="mb-8">
              <h2 className="text-lg font-semibold tracking-tight">Parcours de conversion</h2>
              <p className="mt-1 text-xs text-trace-muted">
                Largeur des barres ∝ nombre d&apos;utilisateurs à chaque étape
              </p>
            </div>
            <FunnelChart steps={data.steps} />
          </section>

          {/* Attribution — style Visitors.now referrers */}
          <section className="grid gap-4 lg:grid-cols-2">
            <AttributionList
              title="Referrers"
              subtitle="Sources qui amènent du trafic dans le funnel"
              rows={data.referrers.map((r) => ({
                name: r.name,
                people: r.people,
                conversions: r.conversions,
              }))}
              showLogo
            />
            <AttributionList
              title="Countries"
              subtitle="Pays d'origine des visiteurs"
              rows={data.countries.map((r) => ({
                name: r.name,
                people: r.people,
                conversions: r.conversions,
              }))}
            />
          </section>
        </>
      )}
    </div>
  );
}
