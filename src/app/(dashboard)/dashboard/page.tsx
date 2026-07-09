"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSites } from "@/components/SitesProvider";
import { DateRangePicker } from "@/components/DateRangePicker";
import { DashboardSiteFilter } from "@/components/DashboardSiteFilter";
import { MetricCard } from "@/components/MetricCard";
import { TrafficChart } from "@/components/TrafficChart";
import { MonthlyRevenueChart } from "@/components/MonthlyRevenueChart";
import { SiteRevenuePie } from "@/components/SiteRevenuePie";
import { type PeriodSelection, formatPeriodLabel } from "@/lib/utils";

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
  revenueSeries: { label: string; value: number }[];
  eventMarkers: { label: string; amount: number; name: string }[];
  monthlyRevenue: { month: string; revenue: number; sites: number }[];
  siteBreakdown: { name: string; revenue: number }[];
  last30m: number;
  last30mSeries: number[];
}

interface VisitorRow {
  id: string;
  pseudonym: string;
  avatarGradient: string;
  country: string | null;
  lastSeenAt: string;
  revenue: number;
}

function buildQuery(siteId: string, period: PeriodSelection) {
  const params = new URLSearchParams({ siteId, range: period.range });
  if (period.range === "custom" && period.start && period.end) {
    params.set("start", period.start);
    params.set("end", period.end);
  }
  return params.toString();
}

export default function DashboardPage() {
  const { sites } = useSites();
  const [siteFilter, setSiteFilter] = useState("all");
  const [period, setPeriod] = useState<PeriodSelection>({ range: "7d" });
  const [data, setData] = useState<DashboardData | null>(null);
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [loading, setLoading] = useState(true);

  const effectiveSiteId = siteFilter;

  useEffect(() => {
    if (!sites.length && effectiveSiteId !== "all") return;
    setLoading(true);
    const qs = buildQuery(effectiveSiteId, period);
    const visitorSite = effectiveSiteId === "all" ? sites[0]?.id : effectiveSiteId;

    Promise.all([
      fetch(`/api/dashboard?${qs}`).then((r) => r.json()),
      visitorSite
        ? fetch(`/api/visitors?siteId=${visitorSite}&sort=recent`).then((r) => r.json())
        : Promise.resolve([]),
    ])
      .then(([dash, vis]) => {
        setData(dash);
        setVisitors(vis);
      })
      .finally(() => setLoading(false));
  }, [effectiveSiteId, period, sites]);

  const siteLabel = useMemo(() => {
    if (effectiveSiteId === "all") return "Tous les sites";
    return sites.find((s) => s.id === effectiveSiteId)?.name || "Site";
  }, [effectiveSiteId, sites]);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-trace-border/50" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-trace-border/50" />
          ))}
        </div>
      </div>
    );
  }

  const maxBar = Math.max(...data.last30mSeries, 1);
  const totalMonthly = data.monthlyRevenue.reduce((s, m) => s + m.revenue, 0);

  return (
    <div className="space-y-8">
      {/* Hero header */}
      <div className="relative rounded-2xl border border-trace-border bg-gradient-to-br from-trace-accent/10 via-trace-card to-trace-card p-6 md:p-8">
        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-trace-accent/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-trace-accent">Analytics</p>
            <h1 className="mt-1 text-2xl font-bold md:text-3xl">Dashboard</h1>
            <p className="mt-1 text-sm text-trace-muted">
              {siteLabel} · {formatPeriodLabel(period)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardSiteFilter value={effectiveSiteId} onChange={setSiteFilter} />
            <DateRangePicker value={period} onChange={setPeriod} />
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="People" value={data.metrics.people.value} change={data.metrics.people.change} />
        <MetricCard label="Revenue" value={data.metrics.revenue.value} change={data.metrics.revenue.change} format="currency" highlight />
        <MetricCard label="Views" value={data.metrics.views.value} change={data.metrics.views.change} />
        <MetricCard label="CR" value={data.metrics.conversionRate.value} change={data.metrics.conversionRate.change} format="percent" />
        <MetricCard label="Bounced" value={data.metrics.bounceRate.value} change={data.metrics.bounceRate.change} format="percent" invertChange />
        <MetricCard label="Duration" value={data.metrics.duration.value} change={data.metrics.duration.change} format="duration" />
      </div>

      {/* Main chart */}
      <div className="card glow-border p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Traffic & Revenue</h2>
            <p className="text-xs text-trace-muted">Évolution sur la période sélectionnée</p>
          </div>
          <div className="flex gap-4 text-xs text-trace-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-zinc-500" /> Traffic</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-trace-accent" /> Revenue</span>
          </div>
        </div>
        <TrafficChart
          data={data.timeSeries}
          revenueData={data.revenueSeries}
          eventMarkers={data.eventMarkers}
        />
      </div>

      {/* Monthly revenue + pie + breakdown */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card glow-border p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Revenue par mois</h2>
              <p className="text-xs text-trace-muted">
                12 derniers mois · {effectiveSiteId === "all" ? `tous les sites (${sites.length})` : siteLabel}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-trace-muted">Total 12 mois</p>
              <p className="text-xl font-bold text-trace-accent">
                {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(totalMonthly)}
              </p>
            </div>
          </div>
          <MonthlyRevenueChart data={data.monthlyRevenue} />
        </div>

        <div className="card glow-border p-6">
          <h2 className="text-lg font-semibold">Revenue par site</h2>
          <p className="text-xs text-trace-muted">
            {effectiveSiteId === "all"
              ? `Répartition · ${sites.length} sites`
              : siteLabel}
          </p>
          <div className="mt-2">
            {effectiveSiteId === "all" && sites.length > 1 ? (
              <SiteRevenuePie data={data.siteBreakdown} />
            ) : (
              <div className="flex flex-col items-center justify-center py-8">
                <p className="text-3xl font-bold text-trace-accent">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(data.metrics.revenue.value)}
                </p>
                <p className="mt-2 text-sm text-trace-muted">{siteLabel}</p>
                {sites.length > 1 && (
                  <p className="mt-4 text-center text-xs text-trace-muted">
                    Sélectionnez « Tous les sites » pour voir le camembert
                  </p>
                )}
              </div>
            )}
          </div>
          {effectiveSiteId === "all" && (
            <div className="mt-4 space-y-2 border-t border-trace-border pt-4">
              {data.siteBreakdown.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: ["#7C6FF0", "#34d399", "#f472b6", "#38bdf8"][i % 4] }}
                    />
                    <span>{s.name}</span>
                  </div>
                  <span className="font-semibold">
                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(s.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/realtime" className="card group p-5 transition-all hover:border-trace-accent/40 hover:shadow-glow">
          <h2 className="text-sm font-medium text-trace-muted">Realtime</h2>
          <p className="mt-2 text-3xl font-bold text-trace-accent">
            {data.last30m}
            <span className="ml-2 text-sm font-normal text-trace-muted">last 30m</span>
          </p>
          <div className="mt-4 flex h-12 items-end gap-1">
            {data.last30mSeries.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-trace-accent/50 transition-all group-hover:bg-trace-accent/70"
                style={{ height: `${(v / maxBar) * 100}%`, minHeight: v ? 4 : 0 }}
              />
            ))}
          </div>
        </Link>

        <div className="card p-5">
          <h2 className="text-sm font-medium text-trace-muted">Sales</h2>
          <p className="mt-2 text-3xl font-bold">{data.metrics.sales.value}</p>
          <p className="mt-2 text-sm text-trace-muted">CR {data.metrics.conversionRate.value.toFixed(1)}%</p>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-medium text-trace-muted">Vues totales</h2>
          <p className="mt-2 text-3xl font-bold">{data.metrics.views.value}</p>
          <p className="mt-2 text-sm text-trace-muted">sur {formatPeriodLabel(period)}</p>
        </div>
      </div>

      {/* Recent visitors */}
      <div className="card overflow-hidden">
        <div className="border-b border-trace-border px-6 py-4">
          <h2 className="font-semibold">Visiteurs récents</h2>
        </div>
        <div className="divide-y divide-trace-border">
          {visitors.slice(0, 10).map((v) => (
            <Link
              key={v.id}
              href={`/visitor/${v.id}?siteId=${effectiveSiteId === "all" ? sites[0]?.id : effectiveSiteId}`}
              className="flex items-center gap-4 px-6 py-3.5 text-sm transition-colors hover:bg-trace-accent/5"
            >
              <div className="h-9 w-9 shrink-0 rounded-full ring-2 ring-trace-accent/20" style={{ background: v.avatarGradient }} />
              <span className="font-medium">{v.pseudonym}</span>
              <span className="text-trace-muted">{v.country || "—"}</span>
              <span className="ml-auto text-trace-muted">
                {new Date(v.lastSeenAt).toLocaleString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </span>
              {v.revenue > 0 && (
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-400">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(v.revenue)}
                </span>
              )}
            </Link>
          ))}
          {visitors.length === 0 && (
            <p className="px-6 py-12 text-center text-sm text-trace-muted">Aucun visiteur pour cette période.</p>
          )}
        </div>
      </div>
    </div>
  );
}
