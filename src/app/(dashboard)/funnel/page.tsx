"use client";

import { useEffect, useState, useCallback } from "react";
import { useSites } from "@/components/SitesProvider";
import { DateRangePicker } from "@/components/DateRangePicker";
import { FunnelChart } from "@/components/FunnelChart";
import { ReferrerName } from "@/components/ReferrerLogo";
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
  const [selectedStep, setSelectedStep] = useState<number | null>(null);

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
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Funnel</h1>
          <p className="text-sm text-trace-muted">Analyse de conversion étape par étape</p>
        </div>
        <DateRangePicker value={period} onChange={setPeriod} />
      </div>

      <div className="card flex flex-wrap items-end gap-3 p-5">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-trace-muted">
            Étapes (paths ou event:Nom)
          </label>
          <input
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            className="w-full rounded-xl border border-trace-border bg-trace-bg px-4 py-2.5 text-sm outline-none focus:border-trace-accent"
            placeholder="event:Signup,/pricing,event:Purchase"
          />
        </div>
        <button
          onClick={loadFunnel}
          className="rounded-xl bg-trace-accent px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          Appliquer
        </button>
      </div>

      {loading || !data ? (
        <div className="card h-80 animate-pulse" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">People</p>
              <p className="mt-1 text-3xl font-bold">{data.totalPeople}</p>
            </div>
            <div className="card glow-border p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">Conversion</p>
              <p className="mt-1 text-3xl font-bold text-trace-accent">{formatPercent(data.globalConversion)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">Étapes</p>
              <p className="mt-1 text-3xl font-bold">{data.steps.length}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-trace-muted">Convertis</p>
              <p className="mt-1 text-3xl font-bold">
                {data.steps[data.steps.length - 1]?.people || 0}
              </p>
            </div>
          </div>

          <div className="card glow-border p-6 md:p-8">
            <h2 className="mb-6 text-center text-sm font-medium text-trace-muted">
              Parcours de conversion →
            </h2>
            <FunnelChart steps={data.steps} />
          </div>

          {/* Step detail panel */}
          <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
            {data.steps.map((step, i) => (
              <button
                key={step.step}
                onClick={() => setSelectedStep(selectedStep === i ? null : i)}
                className={`card p-4 text-left transition-all ${
                  selectedStep === i ? "border-trace-accent glow-border" : "hover:border-trace-accent/30"
                }`}
              >
                <p className="font-mono text-xs text-trace-accent">{step.step}</p>
                <p className="mt-2 text-xl font-bold">{step.people} <span className="text-sm font-normal text-trace-muted">people</span></p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-trace-border">
                  <div
                    className="h-full rounded-full bg-trace-accent transition-all"
                    style={{ width: `${step.globalRate}%` }}
                  />
                </div>
                <p className="mt-2 text-[10px] text-trace-muted">
                  {step.globalRate.toFixed(1)}% du total
                  {i > 0 && ` · −${step.dropoff} (${step.dropoffRate.toFixed(0)}%)`}
                </p>
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <ReferrersTableCard rows={data.referrers} />
            <TableCard title="Countries" rows={data.countries} />
          </div>
        </>
      )}
    </div>
  );
}

function ReferrersTableCard({
  rows,
}: {
  rows: { name: string; people: number; conversions: number }[];
}) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-trace-border px-5 py-4">
        <h2 className="font-semibold">Referrers</h2>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-trace-muted">
            <th className="px-5 py-2">Source</th>
            <th className="px-5 py-2">People</th>
            <th className="px-5 py-2">Conv.</th>
            <th className="px-5 py-2">Rate</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-trace-border">
          {rows.map((r) => (
            <tr key={r.name} className="hover:bg-trace-accent/5">
              <td className="px-5 py-3">
                <ReferrerName name={r.name} />
              </td>
              <td className="px-5 py-3">{r.people}</td>
              <td className="px-5 py-3 text-emerald-400">{r.conversions}</td>
              <td className="px-5 py-3 text-trace-muted">
                {r.people ? ((r.conversions / r.people) * 100).toFixed(1) : 0}%
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="px-5 py-8 text-center text-trace-muted">
                Aucune donnée
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function TableCard({
  title,
  rows,
}: {
  title: string;
  rows: { name: string; people: number; conversions: number }[];
}) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-trace-border px-5 py-4">
        <h2 className="font-semibold">{title}</h2>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-trace-muted">
            <th className="px-5 py-2">Source</th>
            <th className="px-5 py-2">People</th>
            <th className="px-5 py-2">Conv.</th>
            <th className="px-5 py-2">Rate</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-trace-border">
          {rows.map((r) => (
            <tr key={r.name} className="hover:bg-trace-accent/5">
              <td className="px-5 py-3 font-medium">{r.name}</td>
              <td className="px-5 py-3">{r.people}</td>
              <td className="px-5 py-3 text-emerald-400">{r.conversions}</td>
              <td className="px-5 py-3 text-trace-muted">
                {r.people ? ((r.conversions / r.people) * 100).toFixed(1) : 0}%
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="px-5 py-8 text-center text-trace-muted">Aucune donnée</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
