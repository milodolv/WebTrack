import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getDateRangeBounds, normalizeReferrer, type DateRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const siteId = request.nextUrl.searchParams.get("site_id");
    const range = (request.nextUrl.searchParams.get("range") || "7d") as DateRange;

    if (!siteId) {
      return NextResponse.json({ error: "site_id required" }, { status: 400 });
    }

    const { start, end } = getDateRangeBounds(range);

    const sessions = await prisma.session.findMany({
      where: { siteId, firstSeen: { gte: start, lte: end } },
      include: {
        visitor: { select: { id: true, displayName: true } },
        events: {
          orderBy: { timestamp: "asc" },
          select: {
            id: true,
            type: true,
            pagePath: true,
            eventName: true,
            revenueAmount: true,
            timestamp: true,
          },
        },
      },
      orderBy: { lastSeen: "desc" },
      take: 50,
    });

    const formatted = sessions.map((s) => ({
      id: s.id,
      visitorId: s.visitorId,
      visitorName: s.visitor?.displayName || "Anonymous",
      country: s.country,
      city: s.city,
      device: s.device,
      browser: s.browser,
      source: s.utmSource || normalizeReferrer(s.referrerRaw),
      duration: s.durationSeconds,
      isBounce: s.isBounce,
      firstSeen: s.firstSeen,
      lastSeen: s.lastSeen,
      journey: s.events.map((e) => ({
        type: e.type,
        path: e.pagePath,
        name: e.eventName,
        revenue: e.revenueAmount ? Number(e.revenueAmount) : null,
        timestamp: e.timestamp,
      })),
    }));

    return NextResponse.json(formatted);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
