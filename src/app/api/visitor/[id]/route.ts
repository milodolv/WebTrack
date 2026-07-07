import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { normalizeReferrer } from "@/lib/utils";
import { avatarGradient } from "@/lib/names";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    const visitor = await prisma.visitor.findUnique({
      where: { id },
      include: {
        site: { select: { name: true, domain: true } },
        sessions: {
          include: {
            events: { orderBy: { timestamp: "asc" } },
          },
          orderBy: { firstSeen: "desc" },
        },
      },
    });

    if (!visitor) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const firstSession = visitor.sessions[visitor.sessions.length - 1];
    const acquisitionSource =
      firstSession?.utmSource ||
      normalizeReferrer(firstSession?.referrerRaw) ||
      "Direct";

    const heatmap = await buildActivityHeatmap(visitor.id);

    const sessions = visitor.sessions.map((s) => {
      const pageviews = s.events.filter((e) => e.type === "pageview");
      const pages: { path: string; duration: number }[] = [];

      for (let i = 0; i < pageviews.length; i++) {
        const current = pageviews[i];
        const next = pageviews[i + 1];
        const duration = next
          ? Math.floor((next.timestamp.getTime() - current.timestamp.getTime()) / 1000)
          : Math.max(0, s.durationSeconds - pages.reduce((a, p) => a + p.duration, 0));
        pages.push({
          path: current.pagePath || "/",
          duration,
        });
      }

      return {
        id: s.id,
        firstSeen: s.firstSeen,
        lastSeen: s.lastSeen,
        duration: s.durationSeconds,
        country: s.country,
        city: s.city,
        device: s.device,
        browser: s.browser,
        os: s.os,
        source: s.utmSource || normalizeReferrer(s.referrerRaw),
        pages,
        events: s.events
          .filter((e) => e.type !== "pageview")
          .map((e) => ({
            type: e.type,
            name: e.eventName,
            revenue: e.revenueAmount ? Number(e.revenueAmount) : null,
            metadata: e.metadata,
            timestamp: e.timestamp,
          })),
      };
    });

    return NextResponse.json({
      id: visitor.id,
      displayName: visitor.displayName,
      avatarGradient: avatarGradient(visitor.fingerprint),
      site: visitor.site,
      country: firstSession?.country,
      acquisitionSource,
      firstSeen: visitor.firstSeen,
      lastSeen: visitor.lastSeen,
      totalSessions: visitor.totalSessions,
      totalRevenue: Number(visitor.totalRevenue),
      heatmap,
      sessions,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

async function buildActivityHeatmap(visitorId: string) {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const events = await prisma.event.findMany({
    where: {
      session: { visitorId },
      timestamp: { gte: sixMonthsAgo },
    },
    select: { timestamp: true },
  });

  const counts = new Map<string, number>();
  for (const e of events) {
    const key = e.timestamp.toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const weeks: { date: string; count: number }[][] = [];
  const start = new Date(sixMonthsAgo);
  start.setDate(start.getDate() - start.getDay());

  let currentWeek: { date: string; count: number }[] = [];
  const end = new Date();

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    currentWeek.push({ date: key, count: counts.get(key) || 0 });
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length) weeks.push(currentWeek);

  return weeks;
}
