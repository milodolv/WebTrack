import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { avatarGradient } from "@/lib/names";
import { normalizeReferrer } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const siteId = request.nextUrl.searchParams.get("siteId") || request.nextUrl.searchParams.get("site_id");
  const sort = request.nextUrl.searchParams.get("sort") || "recent";
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const page = parseInt(request.nextUrl.searchParams.get("page") || "1", 10);
  const limit = Math.min(parseInt(request.nextUrl.searchParams.get("limit") || "50", 10), 100);

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const visitors = await prisma.visitor.findMany({
    where: {
      siteId,
      ...(q ? { pseudonym: { contains: q } } : {}),
    },
    include: {
      events: {
        where: { type: { in: ["purchase", "refund"] } },
        select: { amountCents: true, type: true },
      },
      sessions: {
        orderBy: { startedAt: "desc" },
        take: 1,
        select: { utmSource: true, referrer: true },
      },
      _count: { select: { sessions: true, pageViews: true } },
    },
    orderBy: sort === "revenue" ? undefined : { lastSeenAt: "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  const mapped = visitors.map((v) => {
    const revenueCents = v.events.reduce((s, e) => {
      const cents = e.amountCents || 0;
      return s + (e.type === "refund" ? -cents : cents);
    }, 0);
    const lastSession = v.sessions[0];
    const source =
      lastSession?.utmSource || normalizeReferrer(lastSession?.referrer) || null;

    return {
      id: v.id,
      pseudonym: v.pseudonym,
      avatarGradient: avatarGradient(v.avatarSeed),
      country: v.country,
      city: v.city,
      source,
      firstSeenAt: v.firstSeenAt,
      lastSeenAt: v.lastSeenAt,
      sessionCount: v._count.sessions,
      pageViewCount: v._count.pageViews,
      revenue: revenueCents / 100,
    };
  });

  if (sort === "revenue") {
    mapped.sort((a, b) => b.revenue - a.revenue);
  }

  const total = await prisma.visitor.count({
    where: { siteId, ...(q ? { pseudonym: { contains: q } } : {}) },
  });

  return NextResponse.json({ visitors: mapped, total, page, limit });
}
