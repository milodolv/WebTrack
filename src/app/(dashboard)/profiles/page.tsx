"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSites } from "@/components/SitesProvider";
import { VisitorProfileRow } from "@/components/VisitorProfileRow";
import { formatCurrency } from "@/lib/utils";

interface Visitor {
  id: string;
  pseudonym: string;
  avatarGradient: string;
  country: string | null;
  source: string | null;
  lastSeenAt: string;
  firstSeenAt: string;
  sessionCount: number;
  pageViewCount: number;
  revenue: number;
}

export default function ProfilesPage() {
  const { selectedSiteId, sites } = useSites();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState<"recent" | "revenue">("recent");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const siteId = selectedSiteId || sites[0]?.id;

  const fetchVisitors = useCallback(() => {
    if (!siteId) return;
    setLoading(true);
    const params = new URLSearchParams({
      siteId,
      sort,
      limit: "100",
      ...(query ? { q: query } : {}),
    });
    fetch(`/api/visitors?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setVisitors(data.visitors || data);
        setTotal(data.total ?? (data.visitors || data).length);
      })
      .finally(() => setLoading(false));
  }, [siteId, sort, query]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  const totalRevenue = visitors.reduce((s, v) => s + v.revenue, 0);
  const paying = visitors.filter((v) => v.revenue > 0).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visitor profiles</h1>
          <p className="mt-1 text-sm text-trace-muted">
            Parcours complet de chaque visiteur — sessions, sources et revenue
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Rechercher un visiteur…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-sm outline-none focus:border-trace-accent/50"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "recent" | "revenue")}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm outline-none"
          >
            <option value="recent">Plus récents</option>
            <option value="revenue">Plus de revenue</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "Profils", value: total.toLocaleString("fr-FR") },
          { label: "Clients payants", value: String(paying) },
          { label: "Revenue total", value: formatCurrency(totalRevenue) },
          {
            label: "Taux conversion",
            value: total ? `${((paying / total) * 100).toFixed(1)}%` : "0%",
          },
        ].map((s) => (
          <div key={s.label} className="glass-panel p-4">
            <p className="text-xs text-trace-muted">{s.label}</p>
            <p className="mt-1 text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="glass-panel overflow-hidden">
        <div className="border-b border-white/[0.06] px-6 py-4">
          <h2 className="font-semibold">Tous les visiteurs</h2>
          <p className="text-xs text-trace-muted">
            Cross-device · identification · historique complet
          </p>
        </div>
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-white/[0.03]" />
            ))}
          </div>
        ) : (
          <div className="space-y-0.5 p-3">
            {visitors.map((v) => (
              <VisitorProfileRow
                key={v.id}
                id={v.id}
                pseudonym={v.pseudonym}
                avatarGradient={v.avatarGradient}
                source={v.source}
                country={v.country}
                lastSeenAt={v.lastSeenAt}
                revenue={v.revenue}
                href={`/visitor/${v.id}?siteId=${siteId}`}
              />
            ))}
            {visitors.length === 0 && (
              <p className="py-16 text-center text-sm text-trace-muted">
                {query ? "Aucun résultat pour cette recherche." : "Aucun visiteur enregistré."}
              </p>
            )}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-trace-muted">
        Cliquez sur un profil pour voir le parcours complet ·{" "}
        <Link href="/realtime" className="text-trace-accent hover:underline">
          Voir en temps réel →
        </Link>
      </p>
    </div>
  );
}
