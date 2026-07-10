import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getDateRangeBounds,
  getCustomDateRangeBounds,
  isSameDayRange,
  normalizeReferrer,
  variation,
  type DateRange,
} from "@/lib/utils";

function siteFilter(siteId: string) {
  return siteId === "all" ? {} : { siteId };
}

function resolveBounds(range: DateRange, startParam: string | null, endParam: string | null) {
  if (range === "custom" && startParam && endParam) {
    return getCustomDateRangeBounds(startParam, endParam);
  }
  if (startParam && endParam) {
    return getCustomDateRangeBounds(startParam, endParam);
  }
  return getDateRangeBounds(range === "custom" ? "7d" : range);
}

function resolveBucketMode(start: Date, end: Date, range: DateRange) {
  if (range === "today" || isSameDayRange(start, end)) return "hourly" as const;
  return "daily" as const;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const siteId = params.get("siteId") || params.get("site_id");
  const range = (params.get("range") || "7d") as DateRange;
  const startParam = params.get("start");
  const endParam = params.get("end");

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const { start, end, prevStart, prevEnd } = resolveBounds(range, startParam, endParam);
  const filter = siteFilter(siteId);
  const bucketMode = resolveBucketMode(start, end, range);

  const [
    sessions,
    prevSessions,
    pageViews,
    prevPageViews,
    revenueEvents,
    prevRevenueEvents,
    purchases,
    prevPurchases,
    monthlyRevenue,
    siteBreakdown,
  ] = await Promise.all([
    prisma.session.findMany({
      where: { ...filter, startedAt: { gte: start, lte: end } },
      include: { pageViews: true },
    }),
    prisma.session.findMany({
      where: { ...filter, startedAt: { gte: prevStart, lte: prevEnd } },
      include: { pageViews: true },
    }),
    prisma.pageView.count({
      where: { ...filter, enteredAt: { gte: start, lte: end } },
    }),
    prisma.pageView.count({
      where: { ...filter, enteredAt: { gte: prevStart, lte: prevEnd } },
    }),
    prisma.event.findMany({
      where: {
        ...filter,
        type: { in: ["purchase", "refund"] },
        amountCents: { not: null },
        createdAt: { gte: start, lte: end },
      },
      select: { amountCents: true, type: true },
    }),
    prisma.event.findMany({
      where: {
        ...filter,
        type: { in: ["purchase", "refund"] },
        amountCents: { not: null },
        createdAt: { gte: prevStart, lte: prevEnd },
      },
      select: { amountCents: true, type: true },
    }),
    prisma.event.count({
      where: { ...filter, type: "purchase", createdAt: { gte: start, lte: end } },
    }),
    prisma.event.count({
      where: { ...filter, type: "purchase", createdAt: { gte: prevStart, lte: prevEnd } },
    }),
    buildMonthlyRevenue(filter),
    siteId === "all" ? buildSiteBreakdown(start, end) : buildSiteBreakdown(start, end, siteId),
  ]);

  const people = new Set(sessions.map((s) => s.visitorId)).size;
  const prevPeople = new Set(prevSessions.map((s) => s.visitorId)).size;

  const sumRevenue = (events: { amountCents: number | null; type: string }[]) =>
    events.reduce((s, e) => {
      const cents = e.amountCents || 0;
      return s + (e.type === "refund" ? -cents : cents);
    }, 0) / 100;

  const revenue = sumRevenue(revenueEvents);
  const prevRevenue = sumRevenue(prevRevenueEvents);

  const bounceSessions = sessions.filter((s) => s.pageViews.length <= 1).length;
  const bounceRate = sessions.length ? (bounceSessions / sessions.length) * 100 : 0;
  const prevBounceSessions = prevSessions.filter((s) => s.pageViews.length <= 1).length;
  const prevBounceRate = prevSessions.length
    ? (prevBounceSessions / prevSessions.length) * 100
    : 0;

  const avgDuration = sessions.length
    ? sessions.reduce((s, x) => s + (x.durationSec || 0), 0) / sessions.length
    : 0;
  const prevAvgDuration = prevSessions.length
    ? prevSessions.reduce((s, x) => s + (x.durationSec || 0), 0) / prevSessions.length
    : 0;

  const conversionRate = people ? (purchases / people) * 100 : 0;
  const prevConversionRate = prevPeople ? (prevPurchases / prevPeople) * 100 : 0;

  const [timeSeries, revenueSeries, eventMarkers, last30mSeries, channelAttribution] = await Promise.all([
    buildTimeSeries(filter, start, end, bucketMode),
    buildRevenueSeries(filter, start, end, bucketMode),
    buildEventMarkers(filter, start, end, bucketMode),
    buildLast30mSeries(filter),
    buildChannelAttribution(filter, start, end),
  ]);

  const last30m = await prisma.visitor.count({
    where: {
      ...filter,
      lastSeenAt: { gte: new Date(Date.now() - 30 * 60 * 1000) },
    },
  });

  return NextResponse.json({
    metrics: {
      people: { value: people, change: variation(people, prevPeople) },
      revenue: { value: revenue, change: variation(revenue, prevRevenue) },
      views: { value: pageViews, change: variation(pageViews, prevPageViews) },
      conversionRate: { value: conversionRate, change: variation(conversionRate, prevConversionRate) },
      bounceRate: { value: bounceRate, change: variation(bounceRate, prevBounceRate) },
      duration: { value: Math.round(avgDuration), change: variation(avgDuration, prevAvgDuration) },
      sales: { value: purchases, change: variation(purchases, prevPurchases) },
    },
    timeSeries,
    revenueSeries,
    eventMarkers,
    monthlyRevenue,
    siteBreakdown,
    last30m,
    last30mSeries,
    channelAttribution,
    period: { start: start.toISOString(), end: end.toISOString() },
  });
}

async function buildChannelAttribution(
  filter: { siteId?: string },
  start: Date,
  end: Date
) {
  const sessions = await prisma.session.findMany({
    where: { ...filter, startedAt: { gte: start, lte: end } },
    select: { visitorId: true, utmSource: true, referrer: true },
  });

  const peopleMap = new Map<string, Set<string>>();
  for (const s of sessions) {
    const channel = s.utmSource || normalizeReferrer(s.referrer) || "Direct";
    if (!peopleMap.has(channel)) peopleMap.set(channel, new Set());
    peopleMap.get(channel)!.add(s.visitorId);
  }

  const purchases = await prisma.event.findMany({
    where: {
      ...filter,
      type: { in: ["purchase", "refund"] },
      createdAt: { gte: start, lte: end },
    },
    include: { session: { select: { utmSource: true, referrer: true } } },
  });

  const revenueMap = new Map<string, number>();
  const convMap = new Map<string, number>();
  for (const p of purchases) {
    const channel =
      p.session?.utmSource || normalizeReferrer(p.session?.referrer) || "Direct";
    const cents = p.amountCents || 0;
    const delta = (p.type === "refund" ? -cents : cents) / 100;
    revenueMap.set(channel, (revenueMap.get(channel) || 0) + delta);
    if (p.type === "purchase") {
      convMap.set(channel, (convMap.get(channel) || 0) + 1);
    }
  }

  const channels = new Set([
    ...Array.from(peopleMap.keys()),
    ...Array.from(revenueMap.keys()),
  ]);
  return Array.from(channels)
    .map((name) => ({
      name,
      people: peopleMap.get(name)?.size || 0,
      revenue: Math.round((revenueMap.get(name) || 0) * 100) / 100,
      conversions: convMap.get(name) || 0,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.people - a.people)
    .slice(0, 10);
}

async function buildMonthlyRevenue(filter: { siteId?: string }) {
  const since = new Date();
  since.setMonth(since.getMonth() - 11);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const events = await prisma.event.findMany({
    where: {
      ...filter,
      type: { in: ["purchase", "refund"] },
      amountCents: { not: null },
      createdAt: { gte: since },
    },
    select: { createdAt: true, amountCents: true, type: true, siteId: true },
  });

  const buckets = new Map<string, { revenue: number; sites: Set<string> }>();
  for (let i = 0; i < 12; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const key = d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
    buckets.set(key, { revenue: 0, sites: new Set() });
  }

  for (const e of events) {
    const key = e.createdAt.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const cents = e.amountCents || 0;
    bucket.revenue += (e.type === "refund" ? -cents : cents) / 100;
    bucket.sites.add(e.siteId);
  }

  return Array.from(buckets.entries()).map(([month, data]) => ({
    month,
    revenue: Math.round(data.revenue * 100) / 100,
    sites: data.sites.size,
  }));
}

async function buildSiteBreakdown(start: Date, end: Date, filterSiteId?: string) {
  const sites = await prisma.site.findMany({
    where: filterSiteId ? { id: filterSiteId } : undefined,
    select: { id: true, name: true },
  });
  const events = await prisma.event.findMany({
    where: {
      ...(filterSiteId ? { siteId: filterSiteId } : {}),
      type: { in: ["purchase", "refund"] },
      amountCents: { not: null },
      createdAt: { gte: start, lte: end },
    },
    select: { siteId: true, amountCents: true, type: true },
  });

  const map = new Map<string, number>();
  for (const e of events) {
    const cents = e.amountCents || 0;
    map.set(e.siteId, (map.get(e.siteId) || 0) + (e.type === "refund" ? -cents : cents) / 100);
  }

  return sites
    .map((s) => ({ name: s.name, revenue: Math.round((map.get(s.id) || 0) * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue);
}

async function buildTimeSeries(
  filter: { siteId?: string },
  start: Date,
  end: Date,
  mode: "hourly" | "daily"
) {
  const views = await prisma.pageView.findMany({
    where: { ...filter, enteredAt: { gte: start, lte: end } },
    select: { enteredAt: true },
    orderBy: { enteredAt: "asc" },
  });
  return bucketByTime(views.map((v) => v.enteredAt), mode, start, end);
}

async function buildRevenueSeries(
  filter: { siteId?: string },
  start: Date,
  end: Date,
  mode: "hourly" | "daily"
) {
  const events = await prisma.event.findMany({
    where: { ...filter, type: "purchase", createdAt: { gte: start, lte: end } },
    select: { createdAt: true, amountCents: true },
    orderBy: { createdAt: "asc" },
  });
  const buckets = initBuckets(mode, start, end);
  for (const e of events) {
    const key = bucketKey(e.createdAt, mode);
    buckets.set(key, (buckets.get(key) || 0) + (e.amountCents || 0) / 100);
  }
  return Array.from(buckets.entries()).map(([label, value]) => ({ label, value }));
}

async function buildEventMarkers(
  filter: { siteId?: string },
  start: Date,
  end: Date,
  mode: "hourly" | "daily"
) {
  const events = await prisma.event.findMany({
    where: { ...filter, type: "purchase", createdAt: { gte: start, lte: end } },
    select: { createdAt: true, amountCents: true, name: true },
    orderBy: { createdAt: "asc" },
  });
  return events.map((e) => ({
    label: bucketKey(e.createdAt, mode),
    amount: (e.amountCents || 0) / 100,
    name: e.name,
  }));
}

async function buildLast30mSeries(filter: { siteId?: string }) {
  const since = new Date(Date.now() - 30 * 60 * 1000);
  const views = await prisma.pageView.findMany({
    where: { ...filter, enteredAt: { gte: since } },
    select: { enteredAt: true },
  });
  const buckets = Array(6).fill(0);
  const now = Date.now();
  for (const v of views) {
    const minsAgo = Math.floor((now - v.enteredAt.getTime()) / (5 * 60 * 1000));
    const idx = 5 - Math.min(minsAgo, 5);
    buckets[idx]++;
  }
  return buckets;
}

function initBuckets(mode: "hourly" | "daily", start: Date, end: Date) {
  const buckets = new Map<string, number>();
  if (mode === "hourly") {
    for (let h = 0; h < 24; h++) {
      buckets.set(`${h.toString().padStart(2, "0")}:00`, 0);
    }
  } else {
    const current = new Date(start);
    while (current <= end) {
      buckets.set(current.toISOString().slice(0, 10), 0);
      current.setDate(current.getDate() + 1);
    }
  }
  return buckets;
}

function bucketKey(date: Date, mode: "hourly" | "daily") {
  if (mode === "hourly") {
    return `${date.getHours().toString().padStart(2, "0")}:00`;
  }
  return date.toISOString().slice(0, 10);
}

function bucketByTime(dates: Date[], mode: "hourly" | "daily", start: Date, end: Date) {
  const buckets = initBuckets(mode, start, end);
  for (const d of dates) {
    const key = bucketKey(d, mode);
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  return Array.from(buckets.entries()).map(([label, value]) => ({ label, value }));
}
