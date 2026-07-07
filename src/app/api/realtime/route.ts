import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { normalizeReferrer } from "@/lib/utils";

const ACTIVE_WINDOW_MS = 30 * 60 * 1000;

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const siteId = request.nextUrl.searchParams.get("site_id");

    if (!siteId) {
      return NextResponse.json({ error: "site_id required" }, { status: 400 });
    }

    const since = new Date(Date.now() - ACTIVE_WINDOW_MS);

    const sessions = await prisma.session.findMany({
      where: { siteId, lastSeen: { gte: since } },
      include: {
        visitor: { select: { displayName: true } },
        events: {
          orderBy: { timestamp: "desc" },
          take: 1,
          select: { pagePath: true },
        },
      },
    });

    const mapPoints: {
      lat: number;
      lng: number;
      count: number;
      country: string;
      city: string | null;
    }[] = [];

    const geoGroups = new Map<string, typeof mapPoints[0]>();

    for (const s of sessions) {
      if (s.lat == null || s.lng == null) continue;
      const key = `${s.lat.toFixed(1)}_${s.lng.toFixed(1)}`;
      const existing = geoGroups.get(key);
      if (existing) {
        existing.count++;
      } else {
        geoGroups.set(key, {
          lat: s.lat,
          lng: s.lng,
          count: 1,
          country: s.country || "Unknown",
          city: s.city,
        });
      }
    }

    mapPoints.push(...Array.from(geoGroups.values()));

    const pageCounts = new Map<string, number>();
    const referrerCounts = new Map<string, number>();
    const countryCounts = new Map<string, number>();

    for (const s of sessions) {
      const page = s.events[0]?.pagePath || "/";
      pageCounts.set(page, (pageCounts.get(page) || 0) + 1);

      const ref = s.utmSource || normalizeReferrer(s.referrerRaw);
      referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);

      const country = s.country || "Unknown";
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    }

    const sortMap = (m: Map<string, number>) =>
      Array.from(m.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return NextResponse.json({
      activeCount: sessions.length,
      mapPoints,
      sessions: sessions.map((s) => ({
        id: s.id,
        visitorName: s.visitor?.displayName,
        country: s.country,
        city: s.city,
        lat: s.lat,
        lng: s.lng,
        currentPage: s.events[0]?.pagePath || "/",
        source: s.utmSource || normalizeReferrer(s.referrerRaw),
        lastSeen: s.lastSeen,
      })),
      pages: sortMap(pageCounts),
      referrers: sortMap(referrerCounts),
      countries: sortMap(countryCounts),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
