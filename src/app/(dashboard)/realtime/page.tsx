"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useCallback } from "react";
import { useSites } from "@/components/SitesProvider";
import { ActivityFeed, type ActivityItem } from "@/components/ActivityFeed";

const EarthGlobe = dynamic(() => import("@/components/EarthGlobe"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-trace-accent border-t-transparent" />
    </div>
  ),
});

interface RealtimeData {
  activeCount: number;
  sites: { id: string; name: string; color: string; active: number }[];
  visitors: {
    id: string;
    pseudonym: string;
    siteName: string;
    siteColor: string;
    country: string | null;
    city: string | null;
    lat: number | null;
    lng: number | null;
    currentPage: string;
    source: string;
  }[];
  pages: { name: string; count: number }[];
  referrers: { name: string; count: number }[];
  countries: { name: string; count: number }[];
  siteActivity: { name: string; count: number }[];
}

export default function RealtimePage() {
  const { selectedSiteId, sites } = useSites();
  const [siteFilter, setSiteFilter] = useState<string>("all");
  const [data, setData] = useState<RealtimeData | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [tab, setTab] = useState<"pages" | "referrers" | "countries" | "visitors" | "sites" | "activity">("visitors");

  const effectiveSite = siteFilter === "all" ? "all" : siteFilter || selectedSiteId;

  const fetchData = useCallback(() => {
    if (!effectiveSite) return;
    fetch(`/api/realtime?siteId=${effectiveSite}`)
      .then((r) => r.json())
      .then(setData);
    fetch(`/api/activity?siteId=${effectiveSite}&limit=30`)
      .then((r) => r.json())
      .then((d) => setActivity(d.items || []));
  }, [effectiveSite]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const globeVisitors = (data?.visitors || [])
    .filter((v) => v.lat != null && v.lng != null)
    .map((v) => ({
      id: v.id,
      lat: v.lat!,
      lng: v.lng!,
      siteName: v.siteName,
      siteColor: v.siteColor,
      pseudonym: v.pseudonym,
      city: v.city,
      country: v.country,
      currentPage: v.currentPage,
      source: v.source,
    }));

  const panelItems =
    tab === "pages"
      ? data?.pages
      : tab === "referrers"
        ? data?.referrers
        : tab === "countries"
          ? data?.countries
          : tab === "sites"
            ? data?.siteActivity
            : null;

  return (
    <div className="relative -mx-4 flex min-h-[calc(100vh-6rem)] flex-col md:-mx-0">
      <div className="absolute left-0 right-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-0">
        <div>
          <h1 className="text-xl font-bold">Realtime</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-sm text-trace-muted">
              {data?.activeCount ?? 0} visiteurs actifs
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-trace-border bg-trace-card/90 px-3 py-2 backdrop-blur-sm">
          <select
            value={effectiveSite || "all"}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="bg-transparent text-sm font-medium outline-none"
          >
            <option value="all">Tous les sites ({sites.length})</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Site color legend */}
      {data?.sites && data.sites.length > 0 && (
        <div className="absolute left-4 top-20 z-20 flex flex-col gap-1.5 rounded-xl border border-trace-border/60 bg-trace-card/80 p-3 backdrop-blur-sm md:left-0">
          {data.sites.map((s) => (
            <div key={s.id} className="flex items-center gap-2 text-xs">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              <span className="text-trace-muted">{s.name}</span>
              <span className="font-bold text-trace-text">{s.active}</span>
            </div>
          ))}
        </div>
      )}

      {/* 3D Globe */}
      <div
        className="relative overflow-hidden rounded-2xl border border-trace-border"
        style={{ height: "calc(100vh - 220px)", minHeight: 560 }}
      >
        <EarthGlobe visitors={globeVisitors} countryActivity={data?.countries || []} />
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-4 left-4 right-4 z-20 mx-auto max-w-3xl">
        <div className="rounded-2xl border border-trace-border/80 bg-trace-card/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex gap-2 overflow-x-auto">
            {(["visitors", "activity", "sites", "pages", "referrers", "countries"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all ${
                  tab === t ? "bg-trace-accent text-white" : "text-trace-muted hover:bg-trace-border"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "visitors" ? (
            <div className="max-h-36 space-y-2 overflow-y-auto">
              {(data?.visitors || []).map((v) => (
                <div key={v.id} className="flex items-center justify-between rounded-lg bg-trace-bg/50 px-3 py-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: v.siteColor }} />
                    <span className="font-medium">{v.pseudonym}</span>
                    <span className="text-xs text-trace-muted">
                      {[v.city, v.country].filter(Boolean).join(", ") || "—"}
                    </span>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-mono text-trace-accent">{v.currentPage}</p>
                    <p style={{ color: v.siteColor }}>{v.siteName}</p>
                  </div>
                </div>
              ))}
              {(!data?.visitors || data.visitors.length === 0) && (
                <p className="py-4 text-center text-sm text-trace-muted">Aucun visiteur actif</p>
              )}
            </div>
          ) : tab === "activity" ? (
            <div className="max-h-48 overflow-y-auto">
              <ActivityFeed
                items={activity}
                siteId={
                  effectiveSite && effectiveSite !== "all" ? effectiveSite : undefined
                }
                compact
              />
            </div>
          ) : (
            <div className="grid max-h-36 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
              {(panelItems || []).map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg bg-trace-bg/50 px-3 py-2 text-sm">
                  <span className="truncate text-trace-muted">{item.name}</span>
                  <span className="ml-2 font-bold text-trace-accent">{item.count}</span>
                </div>
              ))}
              {(!panelItems || panelItems.length === 0) && (
                <p className="col-span-full py-4 text-center text-sm text-trace-muted">Aucune activité</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
