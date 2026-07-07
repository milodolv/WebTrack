"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useSites } from "@/components/SitesProvider";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface RealtimeData {
  activeCount: number;
  mapPoints: { lat: number; lng: number; count: number; country: string; city: string | null }[];
  pages: { name: string; count: number }[];
  referrers: { name: string; count: number }[];
  countries: { name: string; count: number }[];
}

export default function RealtimePage() {
  const { selectedSiteId } = useSites();
  const [data, setData] = useState<RealtimeData | null>(null);

  const fetchData = useCallback(() => {
    if (!selectedSiteId) return;
    fetch(`/api/realtime?site_id=${selectedSiteId}`)
      .then((r) => r.json())
      .then(setData);
  }, [selectedSiteId]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Realtime</h1>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-sm text-trace-muted">
            {data?.activeCount ?? "—"} actifs (30 min)
          </span>
        </div>
      </div>

      <div className="card overflow-hidden p-2">
        <div className="h-[400px] w-full">
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ scale: 140, center: [10, 20] }}
            style={{ width: "100%", height: "100%" }}
          >
            <ZoomableGroup>
              <Geographies geography={GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill="#1a1a2e"
                      stroke="#2a2a3e"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: "none" },
                        hover: { fill: "#22223a", outline: "none" },
                        pressed: { outline: "none" },
                      }}
                    />
                  ))
                }
              </Geographies>
              {data?.mapPoints.map((p, i) => (
                <Marker key={i} coordinates={[p.lng, p.lat]}>
                  <circle
                    r={Math.min(4 + p.count * 3, 16)}
                    fill="#3b82f6"
                    fillOpacity={0.7}
                    stroke="#60a5fa"
                    strokeWidth={1}
                  />
                </Marker>
              ))}
            </ZoomableGroup>
          </ComposableMap>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <PanelList title="Pages actives" items={data?.pages} />
        <PanelList title="Referrers actifs" items={data?.referrers} />
        <PanelList title="Countries actifs" items={data?.countries} />
      </div>
    </div>
  );
}

function PanelList({
  title,
  items,
}: {
  title: string;
  items?: { name: string; count: number }[];
}) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-trace-border px-4 py-3">
        <h2 className="text-sm font-medium">{title}</h2>
      </div>
      <div className="divide-y divide-trace-border">
        {(items || []).map((item) => (
          <div key={item.name} className="flex items-center justify-between px-4 py-2 text-sm">
            <span className="truncate">{item.name}</span>
            <span className="font-medium text-trace-blue">{item.count}</span>
          </div>
        ))}
        {(!items || items.length === 0) && (
          <p className="px-4 py-6 text-center text-sm text-trace-muted">Aucune activité</p>
        )}
      </div>
    </div>
  );
}
