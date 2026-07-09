import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeReferrer } from "@/lib/utils";
import { avatarGradient } from "@/lib/names";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const siteId = request.nextUrl.searchParams.get("siteId") || request.nextUrl.searchParams.get("site_id");

  const visitor = siteId
    ? await prisma.visitor.findUnique({
        where: { siteId_id: { siteId, id } },
        include: {
          site: { select: { name: true, domain: true } },
          sessions: {
            include: {
              pageViews: { orderBy: { enteredAt: "asc" } },
              events: { orderBy: { createdAt: "asc" } },
            },
            orderBy: { startedAt: "desc" },
          },
        },
      })
    : await prisma.visitor.findFirst({
        where: { id },
        include: {
          site: { select: { name: true, domain: true } },
          sessions: {
            include: {
              pageViews: { orderBy: { enteredAt: "asc" } },
              events: { orderBy: { createdAt: "asc" } },
            },
            orderBy: { startedAt: "desc" },
          },
        },
      });

  if (!visitor) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const firstSession = visitor.sessions[visitor.sessions.length - 1];
  const acquisitionSource =
    firstSession?.utmSource || normalizeReferrer(firstSession?.referrer) || "Direct";

  const revenueEvents = await prisma.event.findMany({
    where: {
      siteId: visitor.siteId,
      visitorId: visitor.id,
      type: { in: ["purchase", "refund"] },
    },
    select: { amountCents: true, type: true },
  });

  const totalRevenue =
    revenueEvents.reduce((s, e) => {
      const cents = e.amountCents || 0;
      return s + (e.type === "refund" ? -cents : cents);
    }, 0) / 100;

  const heatmap = await buildActivityHeatmap(visitor.siteId, visitor.id);

  const sessions = visitor.sessions.map((s) => ({
    id: s.id,
    startedAt: s.startedAt,
    duration: s.durationSec || 0,
    country: visitor.country,
    city: visitor.city,
    deviceType: s.deviceType,
    browser: s.browser,
    os: s.os,
    source: s.utmSource || normalizeReferrer(s.referrer),
    refSource: s.refSource,
    pages: s.pageViews.map((p) => ({
      path: p.path,
      duration: p.durationSec || 0,
      enteredAt: p.enteredAt,
    })),
    events: s.events.map((e) => ({
      id: e.id,
      type: e.type,
      name: e.name,
      amount: e.amountCents ? e.amountCents / 100 : null,
      currency: e.currency,
      metadata: e.metadata ? JSON.parse(e.metadata) : null,
      source: e.source,
      createdAt: e.createdAt,
    })),
  }));

  return NextResponse.json({
    id: visitor.id,
    siteId: visitor.siteId,
    pseudonym: visitor.pseudonym,
    avatarGradient: avatarGradient(visitor.avatarSeed),
    site: visitor.site,
    country: visitor.country,
    city: visitor.city,
    acquisitionSource,
    firstSeenAt: visitor.firstSeenAt,
    lastSeenAt: visitor.lastSeenAt,
    totalSessions: visitor.sessions.length,
    totalRevenue,
    heatmap,
    sessions,
  });
}

async function buildActivityHeatmap(siteId: string, visitorId: string) {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [pageViews, events] = await Promise.all([
    prisma.pageView.findMany({
      where: { siteId, visitorId, enteredAt: { gte: sixMonthsAgo } },
      select: { enteredAt: true },
    }),
    prisma.event.findMany({
      where: { siteId, visitorId, createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    }),
  ]);

  const counts = new Map<string, number>();
  for (const item of [...pageViews, ...events]) {
    const date = "enteredAt" in item ? item.enteredAt : item.createdAt;
    const key = date.toISOString().slice(0, 10);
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
