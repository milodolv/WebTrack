"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSites } from "@/components/SitesProvider";
import { RangeSelector } from "@/components/RangeSelector";
import { MetricCard } from "@/components/MetricCard";
import { TrafficChart } from "@/components/TrafficChart";
import { type DateRange, formatDuration } from "@/lib/utils";

interface DashboardData {
  metrics: {
    people: { value: number; change: number | null };
    revenue: { value: number; change: number | null };
    views: { value: number; change: number | null };
    conversionRate: { value: number; change: number | null };
    bounceRate: { value: number; change: number | null };
    duration: { value: number; change: number | null };
    sales: { value: number; change: number | null };
  };
  timeSeries: { label: string; value: number }[];
  last30m: number;
  last30mSeries: number[];
}

interface SessionRow {
  id: string;
  visitorId: string | null;
  visitorName: string;
  country: string | null;
  source: string;
  duration: number;
  journey: { type: string; path: string | null }[];
}

export default function DashboardPage() {
  const { selectedSiteId } = useSites();
  const [range, setRange] = useState<DateRange>("7d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedSiteId) return;
    setLoading(true);

    Promise.all([
      fetch(`/api/dashboard?site_id=${selectedSiteId}&range=${range}`).then((r) => r.json()),
      fetch(`/api/sessions?site_id=${selectedSiteId}&range=${range}`).then((r) => r.json()),
    ])
      .then(([dash, sess]) => {
        setData(dash);
        setSessions(sess);
      })
      .finally(() => setLoading(false));
  }, [selectedSiteId, range]);

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-trace-border" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const maxBar = Math.max(...data.last30mSeries, 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <RangeSelector value={range} onChange={setRange} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="People" value={data.metrics.people.value} change={data.metrics.people.change} />
        <MetricCard label="Revenue" value={data.metrics.revenue.value} change={data.metrics.revenue.change} format="currency" />
        <MetricCard label="Views" value={data.metrics.views.value} change={data.metrics.views.change} />
        <MetricCard label="CR" value={data.metrics.conversionRate.value} change={data.metrics.conversionRate.change} format="percent" />
        <MetricCard label="Bounce" value={data.metrics.bounceRate.value} change={data.metrics.bounceRate.change} format="percent" />
        <MetricCard label="Duration" value={data.metrics.duration.value} change={data.metrics.duration.change} format="duration" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card glow-border p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-medium text-trace-muted">Trafic</h2>
          <TrafficChart data={data.timeSeries} />
        </div>

        <Link href="/realtime" className="card p-5 transition-colors hover:border-trace-blue/40">
          <h2 className="text-sm font-medium text-trace-muted">Temps réel</h2>
          <p className="mt-2 text-3xl font-bold text-trace-blue">
            {data.last30m} <span className="text-base font-normal text-trace-muted">people in the last 30m</span>
          </p>
          <div className="mt-4 flex h-12 items-end gap-1">
            {data.last30mSeries.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-trace-blue/60"
                style={{ height: `${(v / maxBar) * 100}%`, minHeight: v ? 4 : 0 }}
              />
            ))}
          </div>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-sm font-medium text-trace-muted">Revenue</h2>
          <p className="mt-2 text-2xl font-bold">
            {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(data.metrics.revenue.value)}
          </p>
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-medium text-trace-muted">Sales</h2>
          <p className="mt-2 text-2xl font-bold">{data.metrics.sales.value}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-trace-border px-5 py-3">
          <h2 className="text-sm font-medium">Sessions récentes</h2>
        </div>
        <div className="divide-y divide-trace-border">
          {sessions.slice(0, 20).map((s) => (
            <div key={s.id} className="flex items-center gap-4 px-5 py-3 text-sm">
              {s.visitorId ? (
                <Link href={`/visitor/${s.visitorId}`} className="font-medium text-trace-blue hover:underline">
                  {s.visitorName}
                </Link>
              ) : (
                <span className="font-medium">{s.visitorName}</span>
              )}
              <span className="text-trace-muted">{s.country || "—"}</span>
              <span className="text-trace-muted">{s.source}</span>
              <span className="text-trace-muted">{formatDuration(s.duration)}</span>
              <div className="ml-auto flex gap-1 overflow-hidden">
                {s.journey.slice(0, 5).map((j, i) => (
                  <span key={i} className="rounded bg-trace-border px-1.5 py-0.5 text-xs text-trace-muted">
                    {j.path || "/"}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {sessions.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-trace-muted">Aucune session pour cette période.</p>
          )}
        </div>
      </div>
    </div>
  );
}
