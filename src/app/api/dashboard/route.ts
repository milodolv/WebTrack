import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getDateRangeBounds, variation, type DateRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const siteId = request.nextUrl.searchParams.get("site_id");
    const range = (request.nextUrl.searchParams.get("range") || "7d") as DateRange;

    if (!siteId) {
      return NextResponse.json({ error: "site_id required" }, { status: 400 });
    }

    const { start, end, prevStart, prevEnd } = getDateRangeBounds(range);

    const [sessions, prevSessions, events, prevEvents, revenueEvents, prevRevenueEvents] =
      await Promise.all([
        prisma.session.findMany({
          where: { siteId, firstSeen: { gte: start, lte: end } },
          include: { visitor: true },
        }),
        prisma.session.findMany({
          where: { siteId, firstSeen: { gte: prevStart, lte: prevEnd } },
        }),
        prisma.event.count({
          where: { siteId, type: "pageview", timestamp: { gte: start, lte: end } },
        }),
        prisma.event.count({
          where: { siteId, type: "pageview", timestamp: { gte: prevStart, lte: prevEnd } },
        }),
        prisma.event.findMany({
          where: {
            siteId,
            revenueAmount: { gt: 0 },
            timestamp: { gte: start, lte: end },
          },
          select: { revenueAmount: true },
        }),
        prisma.event.findMany({
          where: {
            siteId,
            revenueAmount: { gt: 0 },
            timestamp: { gte: prevStart, lte: prevEnd },
          },
          select: { revenueAmount: true },
        }),
      ]);

    const people = new Set(sessions.map((s) => s.visitorId).filter(Boolean)).size;
    const prevPeople = new Set(prevSessions.map((s) => s.visitorId).filter(Boolean)).size;

    const views = events;
    const prevViews = prevEvents;

    const revenue = revenueEvents.reduce((s, e) => s + Number(e.revenueAmount || 0), 0);
    const prevRevenue = prevRevenueEvents.reduce(
      (s, e) => s + Number(e.revenueAmount || 0),
      0
    );

    const bounces = sessions.filter((s) => s.isBounce).length;
    const bounceRate = sessions.length ? (bounces / sessions.length) * 100 : 0;
    const prevBounces = prevSessions.filter((s) => s.isBounce).length;
    const prevBounceRate = prevSessions.length
      ? (prevBounces / prevSessions.length) * 100
      : 0;

    const avgDuration = sessions.length
      ? sessions.reduce((s, x) => s + x.durationSeconds, 0) / sessions.length
      : 0;
    const prevAvgDuration = prevSessions.length
      ? prevSessions.reduce((s, x) => s + x.durationSeconds, 0) / prevSessions.length
      : 0;

    const purchaseCount = await prisma.event.count({
      where: { siteId, type: "purchase", timestamp: { gte: start, lte: end } },
    });
    const conversionRate = people ? (purchaseCount / people) * 100 : 0;

    const prevPurchaseCount = await prisma.event.count({
      where: { siteId, type: "purchase", timestamp: { gte: prevStart, lte: prevEnd } },
    });
    const prevConversionRate = prevPeople ? (prevPurchaseCount / prevPeople) * 100 : 0;

    const timeSeries = await buildTimeSeries(siteId, start, end, range);

    const last30m = await prisma.session.count({
      where: {
        siteId,
        lastSeen: { gte: new Date(Date.now() - 30 * 60 * 1000) },
      },
    });

    const last30mSeries = await buildLast30mSeries(siteId);

    return NextResponse.json({
      metrics: {
        people: { value: people, change: variation(people, prevPeople) },
        revenue: { value: revenue, change: variation(revenue, prevRevenue) },
        views: { value: views, change: variation(views, prevViews) },
        conversionRate: {
          value: conversionRate,
          change: variation(conversionRate, prevConversionRate),
        },
        bounceRate: {
          value: bounceRate,
          change: variation(bounceRate, prevBounceRate),
        },
        duration: {
          value: Math.round(avgDuration),
          change: variation(avgDuration, prevAvgDuration),
        },
        sales: { value: purchaseCount, change: variation(purchaseCount, prevPurchaseCount) },
      },
      timeSeries,
      last30m,
      last30mSeries,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

async function buildTimeSeries(
  siteId: string,
  start: Date,
  end: Date,
  range: DateRange
) {
  const events = await prisma.event.findMany({
    where: { siteId, type: "pageview", timestamp: { gte: start, lte: end } },
    select: { timestamp: true },
    orderBy: { timestamp: "asc" },
  });

  const buckets = new Map<string, number>();

  if (range === "today") {
    for (let h = 0; h < 24; h++) {
      buckets.set(`${h.toString().padStart(2, "0")}:00`, 0);
    }
    for (const e of events) {
      const h = e.timestamp.getHours();
      const key = `${h.toString().padStart(2, "0")}:00`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
  } else {
    const current = new Date(start);
    while (current <= end) {
      const key = current.toISOString().slice(0, 10);
      buckets.set(key, 0);
      current.setDate(current.getDate() + 1);
    }
    for (const e of events) {
      const key = e.timestamp.toISOString().slice(0, 10);
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
  }

  return Array.from(buckets.entries()).map(([label, value]) => ({ label, value }));
}

async function buildLast30mSeries(siteId: string) {
  const since = new Date(Date.now() - 30 * 60 * 1000);
  const sessions = await prisma.session.findMany({
    where: { siteId, lastSeen: { gte: since } },
    select: { lastSeen: true },
  });

  const buckets: number[] = Array(6).fill(0);
  const now = Date.now();
  for (const s of sessions) {
    const minsAgo = Math.floor((now - s.lastSeen.getTime()) / (5 * 60 * 1000));
    const idx = 5 - Math.min(minsAgo, 5);
    buckets[idx]++;
  }
  return buckets;
}
