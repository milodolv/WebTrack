"use client";

import { useEffect, useRef, useState, useMemo, useCallback, Component, type ReactNode } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import * as THREE from "three";
import { UniverseBackground } from "@/components/UniverseBackground";

type LayerType = "country" | "region" | "department";

interface GeoFeature {
  type: string;
  properties: Record<string, string>;
  geometry: { type: string; coordinates: unknown };
  layer: LayerType;
}

export interface VisitorPoint {
  id: string;
  lat: number;
  lng: number;
  siteName: string;
  siteColor: string;
  pseudonym: string;
  city?: string | null;
  country?: string | null;
  currentPage?: string;
  source?: string;
}

export interface CountryActivity {
  name: string;
  count: number;
}

interface EarthGlobeProps {
  visitors: VisitorPoint[];
  countryActivity?: CountryActivity[];
  onSelect?: (visitor: VisitorPoint | null) => void;
}

const GEO_URLS = {
  countries:
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson",
  regions:
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson",
  departments:
    "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson",
};

const COUNTRY_ALIASES: Record<string, string[]> = {
  france: ["france", "fr"],
  "united states": ["united states of america", "united states", "usa", "us"],
  "united kingdom": ["united kingdom", "uk", "great britain"],
  germany: ["germany", "deutschland", "de"],
  spain: ["spain", "españa", "es"],
  italy: ["italy", "italia", "it"],
};

class GlobeErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-trace-muted">Le globe 3D n&apos;a pas pu se charger.</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-lg bg-trace-accent px-4 py-2 text-xs text-white"
          >
            Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function normalizeKey(s: string): string {
  return s.toLowerCase().trim();
}

function buildCountryCountMap(activity: CountryActivity[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const { name, count } of activity) {
    const key = normalizeKey(name);
    map.set(key, (map.get(key) || 0) + count);
    for (const [canonical, aliases] of Object.entries(COUNTRY_ALIASES)) {
      if (aliases.includes(key) || key === canonical) {
        map.set(canonical, (map.get(canonical) || 0) + count);
      }
    }
  }
  return map;
}

function countryVisitorCount(feat: GeoFeature, counts: Map<string, number>): number {
  const p = feat.properties;
  const candidates = [p.ADMIN, p.NAME, p.BRK_NAME, p.FORMAL_EN, p.ISO_A2]
    .filter(Boolean)
    .map(normalizeKey);

  for (const c of candidates) {
    if (counts.has(c)) return counts.get(c)!;
    for (const [canonical, aliases] of Object.entries(COUNTRY_ALIASES)) {
      if (c === canonical || aliases.includes(c)) return counts.get(canonical) || 0;
    }
  }

  for (const [name, count] of Array.from(counts.entries())) {
    if (candidates.some((c) => c.includes(name) || name.includes(c))) return count;
  }
  return 0;
}

function detailVisibility(layer: LayerType, zoom: number, zooming: boolean): number {
  if (zooming) {
    return layer === "country" ? 1 : 0;
  }
  if (layer === "department") {
    if (zoom >= 1.0) return 0;
    if (zoom >= 0.8) return (1.0 - zoom) / 0.2;
    return 1;
  }
  if (layer === "region") {
    if (zoom >= 1.7) return 0;
    if (zoom >= 1.4) return (1.7 - zoom) / 0.3;
    return 1;
  }
  return 1;
}

export default function EarthGlobe({ visitors, countryActivity = [], onSelect }: EarthGlobeProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(2.1);
  const zoomingRef = useRef(false);
  const stableTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsListenerRef = useRef<(() => void) | null>(null);
  const rafRef = useRef<number>(0);

  const [dimensions, setDimensions] = useState({ width: 800, height: 560 });
  const [layers, setLayers] = useState<Record<LayerType, GeoFeature[]>>({
    country: [],
    region: [],
    department: [],
  });
  const [displayZoom, setDisplayZoom] = useState(2.1);
  const [isZooming, setIsZooming] = useState(false);
  const [selected, setSelected] = useState<VisitorPoint | null>(null);
  const [mounted, setMounted] = useState(false);

  const countryCounts = useMemo(() => buildCountryCountMap(countryActivity), [countryActivity]);
  const maxCountryCount = useMemo(
    () => Math.max(...countryActivity.map((c) => c.count), 1),
    [countryActivity]
  );

  const globeMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: "#0c0a14",
        emissive: "#151320",
        emissiveIntensity: 0.08,
        shininess: 6,
        specular: new THREE.Color("#222233"),
      }),
    []
  );

  const countryPolygons = useMemo(() => layers.country, [layers.country]);

  const detailPolygons = useMemo(() => {
    if (isZooming) return [];
    const z = displayZoom;
    const result: GeoFeature[] = [];
    if (z < 1.7) result.push(...layers.region);
    if (z < 1.0) result.push(...layers.department);
    return result;
  }, [layers.region, layers.department, displayZoom, isZooming]);

  const renderPolygons = useMemo(
    () => [...countryPolygons, ...detailPolygons],
    [countryPolygons, detailPolygons]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width) || el.clientWidth;
      const h = Math.round(rect.height) || el.clientHeight;
      const width = w > 0 ? w : el.parentElement?.clientWidth || 800;
      const height = h > 0 ? h : el.parentElement?.clientHeight || 560;
      setDimensions({ width: Math.max(width, 320), height: Math.max(height, 400) });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    fetch(GEO_URLS.countries)
      .then((r) => r.json())
      .then((countries) => {
        setLayers((prev) => ({
          ...prev,
          country: (countries.features || []).map((f: GeoFeature) => ({ ...f, layer: "country" })),
        }));
      })
      .catch(() => {});

    fetch(GEO_URLS.regions)
      .then((r) => r.json())
      .then((regions) => {
        setLayers((prev) => ({
          ...prev,
          region: (regions.features || []).map((f: GeoFeature) => ({ ...f, layer: "region" })),
        }));
      })
      .catch(() => {});

    fetch(GEO_URLS.departments)
      .then((r) => r.json())
      .then((departments) => {
        setLayers((prev) => ({
          ...prev,
          department: (departments.features || []).map((f: GeoFeature) => ({
            ...f,
            layer: "department",
            properties: {
              ...f.properties,
              name: f.properties?.nom || f.properties?.name || "",
            },
          })),
        }));
      })
      .catch(() => {});
  }, []);

  const markZooming = useCallback(() => {
    zoomingRef.current = true;
    setIsZooming(true);
    if (stableTimerRef.current) clearTimeout(stableTimerRef.current);
    stableTimerRef.current = setTimeout(() => {
      zoomingRef.current = false;
      setIsZooming(false);
      setDisplayZoom(zoomRef.current);
    }, 400);
  }, []);

  const initGlobe = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const controls = globe.controls?.();
    if (controls) {
      if (controlsListenerRef.current) {
        controls.removeEventListener("change", controlsListenerRef.current);
      }

      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.2;
      controls.enableZoom = true;
      controls.enableDamping = true;
      controls.dampingFactor = 0.15;
      controls.zoomSpeed = 0.45;
      controls.rotateSpeed = 0.3;
      controls.minDistance = 110;
      controls.maxDistance = 400;

      const onChange = () => {
        const pov = globe.pointOfView?.();
        if (pov?.altitude != null) {
          zoomRef.current = pov.altitude;
          markZooming();
        }
      };
      controlsListenerRef.current = onChange;
      controls.addEventListener("change", onChange);
    }

    globe.pointOfView?.({ altitude: 2.1 });
    zoomRef.current = 2.1;
    setDisplayZoom(2.1);
  }, [markZooming]);

  useEffect(() => {
    if (dimensions.width > 0) initGlobe();
    return () => {
      if (stableTimerRef.current) clearTimeout(stableTimerRef.current);
      const globe = globeRef.current;
      const controls = globe?.controls?.();
      if (controls && controlsListenerRef.current) {
        controls.removeEventListener("change", controlsListenerRef.current);
      }
      cancelAnimationFrame(rafRef.current);
    };
  }, [dimensions, initGlobe]);

  const getPolygonAltitude = useCallback(
    (feat: GeoFeature) => {
      const z = zoomRef.current;
      const zooming = zoomingRef.current;
      const vis = detailVisibility(feat.layer, z, zooming);
      if (vis <= 0) return 0;

      if (feat.layer === "country") {
        const heat = countryVisitorCount(feat, countryCounts) / maxCountryCount;
        return 0.003 + heat * 0.035;
      }
      if (feat.layer === "department") return 0.018 * vis;
      if (feat.layer === "region") return 0.009 * vis;
      return 0.003;
    },
    [countryCounts, maxCountryCount]
  );

  const getPolygonCap = useCallback(
    (feat: GeoFeature) => {
      const z = zoomRef.current;
      const zooming = zoomingRef.current;
      const vis = detailVisibility(feat.layer, z, zooming);
      if (vis <= 0) return "rgba(0,0,0,0)";

      if (feat.layer === "country") {
        const count = countryVisitorCount(feat, countryCounts);
        const heat = count / maxCountryCount;
        const alpha = 0.05 + heat * 0.7;
        const r = Math.round(90 + heat * 130);
        const g = Math.round(80 + heat * 100);
        const b = Math.round(200 + heat * 55);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      if (feat.layer === "department") return `rgba(155, 143, 245, ${0.2 * vis})`;
      if (feat.layer === "region") return `rgba(124, 111, 240, ${0.09 * vis})`;
      return "rgba(30, 28, 45, 0.1)";
    },
    [countryCounts, maxCountryCount]
  );

  const points = useMemo(
    () =>
      visitors
        .filter((v) => v.lat != null && v.lng != null)
        .map((v) => ({ ...v, size: 0.45 })),
    [visitors]
  );

  const handlePointClick = useCallback(
    (point: object) => {
      const p = point as VisitorPoint;
      setSelected(p);
      onSelect?.(p);

      const globe = globeRef.current;
      if (globe && p.lat != null && p.lng != null) {
        const controls = globe.controls?.();
        if (controls) controls.autoRotate = false;
        globe.pointOfView?.({ lat: p.lat, lng: p.lng, altitude: 0.45 }, 1500);
      }
    },
    [onSelect]
  );

  const locationLabel = selected
    ? [selected.city, selected.country].filter(Boolean).join(", ") || "Localisation inconnue"
    : "";

  const ready = mounted && dimensions.width > 0 && dimensions.height > 0;
  const zoomLabel = displayZoom;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      style={{ minHeight: 560, height: "100%" }}
    >
      <UniverseBackground />

      <GlobeErrorBoundary>
        {ready && (
          <Globe
            ref={globeRef}
            width={dimensions.width}
            height={dimensions.height}
            globeMaterial={globeMaterial}
            backgroundColor="rgba(0,0,0,0)"
            showAtmosphere={false}
            animateIn={false}
            onGlobeReady={initGlobe}
            globeCurvatureResolution={2}
            polygonsData={renderPolygons}
            polygonAltitude={(d: object) => getPolygonAltitude(d as GeoFeature)}
            polygonCapColor={(d: object) => getPolygonCap(d as GeoFeature)}
            polygonSideColor={() => "rgba(70, 65, 95, 0.12)"}
            polygonStrokeColor={(d: object) => {
              const feat = d as GeoFeature;
              if (feat.layer === "country") {
                const heat = countryVisitorCount(feat, countryCounts) / maxCountryCount;
                return `rgba(180, 170, 255, ${0.2 + heat * 0.5})`;
              }
              if (feat.layer === "department") return "rgba(200, 190, 255, 0.65)";
              if (feat.layer === "region") return "rgba(155, 143, 245, 0.4)";
              return "rgba(100, 95, 130, 0.25)";
            }}
            polygonLabel={(d: object) => {
              const feat = d as GeoFeature;
              const p = feat.properties;
              const name = p.name || p.nom || p.ADMIN || "";
              const count =
                feat.layer === "country" ? countryVisitorCount(feat, countryCounts) : 0;
              const countLabel =
                count > 0
                  ? `<br/><span style="color:#9b8ff5;font-size:10px">${count} visiteur${count > 1 ? "s" : ""}</span>`
                  : "";
              return `<div style="background:rgba(17,17,24,0.95);padding:6px 10px;border-radius:8px;font-size:11px;color:#e8e8ed;border:1px solid rgba(124,111,240,0.4)">
                <b style="color:#c4b8ff">${name}</b>${countLabel}
              </div>`;
            }}
            pointsData={points}
            pointLat="lat"
            pointLng="lng"
            pointColor="siteColor"
            pointAltitude={0.04}
            pointRadius="size"
            pointResolution={6}
            onPointClick={handlePointClick}
            pointLabel={(d: object) => {
              const p = d as VisitorPoint;
              const loc = [p.city, p.country].filter(Boolean).join(", ");
              return `<div style="background:rgba(17,17,24,0.95);padding:8px 12px;border-radius:10px;font-size:12px;color:#e8e8ed;border:2px solid ${p.siteColor}">
                <b>${p.pseudonym}</b><br/><span style="color:#9b8ff5">${loc || "—"}</span>
              </div>`;
            }}
          />
        )}
      </GlobeErrorBoundary>

      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-trace-accent border-t-transparent" />
        </div>
      )}

      {isZooming && (
        <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-3">
          <span className="rounded-full bg-trace-card/70 px-3 py-1 text-[10px] text-trace-muted backdrop-blur-sm">
            Zoom…
          </span>
        </div>
      )}

      {!isZooming && zoomLabel < 1.3 && (
        <div className="absolute bottom-3 left-3 rounded-lg border border-trace-border/50 bg-trace-card/80 px-2.5 py-1 text-[10px] text-trace-muted backdrop-blur-sm">
          {zoomLabel < 0.8 ? "Départements" : "Régions"}
        </div>
      )}

      {selected && (
        <div className="absolute right-4 top-4 z-30 w-64 rounded-2xl border border-trace-accent/40 bg-trace-card/95 p-4 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              onSelect?.(null);
              const globe = globeRef.current;
              if (globe) {
                const controls = globe.controls?.();
                if (controls) controls.autoRotate = true;
                globe.pointOfView?.({ altitude: 2.1 }, 1200);
              }
            }}
            className="absolute right-3 top-3 text-trace-muted hover:text-white"
          >
            ✕
          </button>
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ background: selected.siteColor }} />
            <p className="font-bold">{selected.pseudonym}</p>
          </div>
          <div className="mt-3 rounded-xl bg-trace-bg px-3 py-2 text-sm">
            <p className="text-[10px] uppercase tracking-wider text-trace-muted">Localisation</p>
            <p className="mt-0.5 font-semibold text-trace-accent">{locationLabel}</p>
          </div>
        </div>
      )}
    </div>
  );
}
