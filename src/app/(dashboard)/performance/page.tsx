"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSites } from "@/components/SitesProvider";
import { DateRangePicker } from "@/components/DateRangePicker";
import { ExperienceScore, VitalCard } from "@/components/ExperienceScore";
import { type PeriodSelection, formatPeriodLabel } from "@/lib/utils";

interface PerformanceData {
  score: number;
  grade: string;
  samples: number;
  vitals: {
    lcp: { value: number; status: "good" | "needs" | "poor" } | null;
    cls: { value: number; status: "good" | "needs" | "poor" } | null;
    inp: { value: number; status: "good" | "needs" | "poor" } | null;
    fcp: { value: number; status: "good" | "needs" | "poor" } | null;
    ttfb: { value: number; status: "good" | "needs" | "poor" } | null;
  };
  pages: {
    path: string;
    score: number;
    samples: number;
    lcp: number | null;
    cls: number | null;
    inp: number | null;
  }[];
}

function buildQuery(siteId: string, period: PeriodSelection) {
  const params = new URLSearchParams({ siteId, range: period.range });
  if (period.range === "custom" && period.start && period.end) {
    params.set("start", period.start);
    params.set("end", period.end);
  }
  return params.toString();
}

export default function PerformancePage() {
  const { selectedSiteId, sites } = useSites();
  const [period, setPeriod] = useState<PeriodSelection>({ range: "7d" });
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);

  const siteId = selectedSiteId || sites[0]?.id || "all";

  useEffect(() => {
    if (!sites.length && siteId !== "all") return;
    setLoading(true);
    fetch(`/api/performance?${buildQuery(siteId, period)}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [siteId, period, sites.length]);

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Performance</h1>
          <p className="mt-1 text-sm text-trace-muted">
            Core Web Vitals · Experience Score · breakdown par page
          </p>
          <p className="mt-1 text-xs text-trace-muted">{formatPeriodLabel(period)}</p>
        </div>
        <DateRangePicker value={period} onChange={setPeriod} />
      </div>

      {loading || !data ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-panel h-32 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Hero score */}
          <section className="glass-panel glow-border flex flex-col items-center gap-6 p-8 md:flex-row md:justify-between">
            <div className="text-center md:text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                Experience Score
              </p>
              <h2 className="mt-2 text-3xl font-bold">
                {data.score >= 90
                  ? "Expérience excellente"
                  : data.score >= 70
                    ? "Bonne expérience"
                    : data.score >= 50
                      ? "Expérience moyenne"
                      : "Expérience à améliorer"}
              </h2>
              <p className="mt-2 max-w-md text-sm text-trace-muted">
                Mesure basée sur LCP, CLS, INP, FCP et TTFB — les métriques que Google utilise
                pour le référencement et l&apos;expérience utilisateur.
              </p>
              {data.samples === 0 && (
                <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-2 text-xs text-amber-400">
                  Aucune mesure pour cette période. Installez{" "}
                  <code className="rounded bg-white/5 px-1">track.js</code> sur votre site pour
                  collecter les Web Vitals automatiquement.
                </p>
              )}
            </div>
            <ExperienceScore score={data.score} grade={data.grade} samples={data.samples} />
          </section>

          {/* Vitals grid */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.vitals.lcp && (
              <VitalCard
                label="LCP"
                value={Math.round(data.vitals.lcp.value)}
                unit="ms"
                status={data.vitals.lcp.status}
                description="Largest Contentful Paint — vitesse de chargement"
              />
            )}
            {data.vitals.cls && (
              <VitalCard
                label="CLS"
                value={data.vitals.cls.value}
                unit=""
                status={data.vitals.cls.status}
                description="Cumulative Layout Shift — stabilité visuelle"
              />
            )}
            {data.vitals.inp && (
              <VitalCard
                label="INP"
                value={Math.round(data.vitals.inp.value)}
                unit="ms"
                status={data.vitals.inp.status}
                description="Interaction to Next Paint — réactivité"
              />
            )}
            {data.vitals.fcp && (
              <VitalCard
                label="FCP"
                value={Math.round(data.vitals.fcp.value)}
                unit="ms"
                status={data.vitals.fcp.status}
                description="First Contentful Paint — premier rendu"
              />
            )}
            {data.vitals.ttfb && (
              <VitalCard
                label="TTFB"
                value={Math.round(data.vitals.ttfb.value)}
                unit="ms"
                status={data.vitals.ttfb.status}
                description="Time to First Byte — latence serveur"
              />
            )}
          </section>

          {/* Page breakdown */}
          <section className="glass-panel overflow-hidden">
            <div className="border-b border-white/[0.06] px-6 py-5">
              <h2 className="text-lg font-semibold">Breakdown par page</h2>
              <p className="text-xs text-trace-muted">
                Pages triées par score — identifiez les pages lentes en un coup d&apos;œil
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06] text-left text-xs text-trace-muted">
                    <th className="px-6 py-3 font-medium">Page</th>
                    <th className="px-4 py-3 font-medium">Score</th>
                    <th className="px-4 py-3 font-medium">LCP</th>
                    <th className="px-4 py-3 font-medium">CLS</th>
                    <th className="px-4 py-3 font-medium">INP</th>
                    <th className="px-4 py-3 font-medium">Mesures</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {data.pages.map((p) => (
                    <tr key={p.path} className="hover:bg-white/[0.02]">
                      <td className="max-w-xs truncate px-6 py-3 font-mono text-xs">{p.path}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                            p.score >= 90
                              ? "bg-emerald-500/10 text-emerald-400"
                              : p.score >= 70
                                ? "bg-violet-500/10 text-violet-400"
                                : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {p.score}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-trace-muted">
                        {p.lcp != null ? `${Math.round(p.lcp)}ms` : "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-trace-muted">
                        {p.cls != null ? p.cls.toFixed(3) : "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-trace-muted">
                        {p.inp != null ? `${Math.round(p.inp)}ms` : "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-trace-muted">{p.samples}</td>
                    </tr>
                  ))}
                  {data.pages.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-trace-muted">
                        Aucune donnée de performance disponible
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="text-center text-xs text-trace-muted">
            WebTrack collecte les vitals via{" "}
            <Link href="/settings" className="text-trace-accent hover:underline">
              track.js
            </Link>{" "}
            — sans impact sur vos Core Web Vitals (&lt;1KB)
          </p>
        </>
      )}
    </div>
  );
}
