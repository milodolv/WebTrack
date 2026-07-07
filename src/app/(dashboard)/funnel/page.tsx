"use client";

import { useEffect, useState } from "react";
import { useSites } from "@/components/SitesProvider";
import { RangeSelector } from "@/components/RangeSelector";
import { type DateRange, formatPercent } from "@/lib/utils";

interface FunnelData {
  steps: { step: string; people: number; rate: number }[];
  totalPeople: number;
  globalConversion: number;
  referrers: { name: string; people: number; conversions: number }[];
  countries: { name: string; people: number; conversions: number }[];
}

export default function FunnelPage() {
  const { selectedSiteId } = useSites();
  const [range, setRange] = useState<DateRange>("7d");
  const [steps, setSteps] = useState("/,/pricing,/signup");
  const [data, setData] = useState<FunnelData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedSiteId) return;
    setLoading(true);
    fetch(`/api/funnel?site_id=${selectedSiteId}&range=${range}&steps=${encodeURIComponent(steps)}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSiteId, range]);

  const maxPeople = data?.steps[0]?.people || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Funnel</h1>
        <RangeSelector value={range} onChange={setRange} />
      </div>

      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div className="flex-1">
          <label className="mb-1 block text-xs text-trace-muted">Étapes (séparées par virgule)</label>
          <input
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            className="w-full rounded-lg border border-trace-border bg-trace-bg px-3 py-2 text-sm outline-none focus:border-trace-blue"
            placeholder="/,/pricing,/signup"
          />
        </div>
        <button
          onClick={() => {
            if (!selectedSiteId) return;
            setLoading(true);
            fetch(`/api/funnel?site_id=${selectedSiteId}&range=${range}&steps=${encodeURIComponent(steps)}`)
              .then((r) => r.json())
              .then(setData)
              .finally(() => setLoading(false));
          }}
          className="rounded-lg bg-trace-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          Appliquer
        </button>
      </div>

      {loading || !data ? (
        <div className="card h-64 animate-pulse" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <p className="text-xs text-trace-muted">People total</p>
              <p className="text-2xl font-bold">{data.totalPeople}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-trace-muted">Conversion globale</p>
              <p className="text-2xl font-bold">{formatPercent(data.globalConversion)}</p>
            </div>
          </div>

          <div className="card space-y-4 p-6">
            {data.steps.map((step, i) => (
              <div key={step.step}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-mono">{step.step}</span>
                  <span>
                    {step.people} people
                    {i > 0 && (
                      <span className="ml-2 text-trace-muted">({formatPercent(step.rate)} from prev)</span>
                    )}
                  </span>
                </div>
                <div className="h-8 overflow-hidden rounded-lg bg-trace-border">
                  <div
                    className="flex h-full items-center rounded-lg bg-trace-blue/80 pl-3 text-xs font-medium transition-all"
                    style={{ width: `${Math.max((step.people / maxPeople) * 100, 2)}%` }}
                  >
                    {step.people > 0 && step.people}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <TableCard title="Referrers" rows={data.referrers} />
            <TableCard title="Countries" rows={data.countries} />
          </div>
        </>
      )}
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
      <div className="border-b border-trace-border px-5 py-3">
        <h2 className="text-sm font-medium">{title}</h2>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-trace-muted">
            <th className="px-5 py-2">Name</th>
            <th className="px-5 py-2">People</th>
            <th className="px-5 py-2">Conversions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-trace-border">
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="px-5 py-2">{r.name}</td>
              <td className="px-5 py-2">{r.people}</td>
              <td className="px-5 py-2">{r.conversions}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={3} className="px-5 py-6 text-center text-trace-muted">Aucune donnée</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
