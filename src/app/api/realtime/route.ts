import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeReferrer } from "@/lib/utils";
import { siteColorForId } from "@/lib/site-colors";

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

export async function GET(request: NextRequest) {
  const siteId = request.nextUrl.searchParams.get("siteId") || request.nextUrl.searchParams.get("site_id");

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const since = new Date(Date.now() - ACTIVE_WINDOW_MS);
  const siteFilter = siteId === "all" ? {} : { siteId };

  const [visitors, sites] = await Promise.all([
    prisma.visitor.findMany({
      where: { ...siteFilter, lastSeenAt: { gte: since } },
      include: {
        site: { select: { id: true, name: true } },
        pageViews: {
          where: { enteredAt: { gte: since } },
          orderBy: { enteredAt: "desc" },
          take: 1,
          select: { path: true },
        },
        sessions: {
          where: { startedAt: { gte: since } },
          orderBy: { startedAt: "desc" },
          take: 1,
          select: { referrer: true, utmSource: true, refSource: true },
        },
      },
    }),
    prisma.site.findMany({ select: { id: true, name: true }, orderBy: { createdAt: "asc" } }),
  ]);

  const siteIds = sites.map((s) => s.id);

  const geoGroups = new Map<
    string,
    { lat: number; lng: number; count: number; country: string; city: string | null; siteName: string; siteColor: string }
  >();

  for (const v of visitors) {
    if (v.latitude == null || v.longitude == null) continue;
    const key = `${v.latitude.toFixed(1)}_${v.longitude.toFixed(1)}_${v.siteId}`;
    const color = siteColorForId(v.siteId, siteIds);
    const existing = geoGroups.get(key);
    if (existing) {
      existing.count++;
    } else {
      geoGroups.set(key, {
        lat: v.latitude,
        lng: v.longitude,
        count: 1,
        country: v.country || "Unknown",
        city: v.city,
        siteName: v.site.name,
        siteColor: color,
      });
    }
  }

  const pageCounts = new Map<string, number>();
  const referrerCounts = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const siteCounts = new Map<string, number>();

  for (const v of visitors) {
    const page = v.pageViews[0]?.path || "/";
    pageCounts.set(page, (pageCounts.get(page) || 0) + 1);

    const session = v.sessions[0];
    const ref = session?.utmSource || normalizeReferrer(session?.referrer);
    referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);

    const country = v.country || "Unknown";
    countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    siteCounts.set(v.site.name, (siteCounts.get(v.site.name) || 0) + 1);
  }

  const sortMap = (m: Map<string, number>) =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

  return NextResponse.json({
    activeCount: visitors.length,
    mapPoints: Array.from(geoGroups.values()),
    sites: sites.map((s, i) => ({
      id: s.id,
      name: s.name,
      color: siteColorForId(s.id, siteIds),
      active: siteCounts.get(s.name) || 0,
    })),
    visitors: visitors.map((v) => ({
      id: v.id,
      pseudonym: v.pseudonym,
      siteId: v.siteId,
      siteName: v.site.name,
      siteColor: siteColorForId(v.siteId, siteIds),
      country: v.country,
      city: v.city,
      lat: v.latitude,
      lng: v.longitude,
      currentPage: v.pageViews[0]?.path || "/",
      source: v.sessions[0]?.utmSource || normalizeReferrer(v.sessions[0]?.referrer),
      lastSeenAt: v.lastSeenAt,
    })),
    pages: sortMap(pageCounts),
    referrers: sortMap(referrerCounts),
    countries: sortMap(countryCounts),
    siteActivity: sortMap(siteCounts),
  });
}
