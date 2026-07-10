import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeReferrer } from "@/lib/utils";

function siteFilter(siteId: string) {
  return siteId === "all" ? {} : { siteId };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const siteId = params.get("siteId") || params.get("site_id");
  const limit = Math.min(parseInt(params.get("limit") || "40", 10), 100);

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const filter = siteFilter(siteId);
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [pageViews, events, visitors, sites] = await Promise.all([
    prisma.pageView.findMany({
      where: { ...filter, enteredAt: { gte: since } },
      orderBy: { enteredAt: "desc" },
      take: limit,
      include: {
        visitor: { select: { id: true, pseudonym: true } },
        site: { select: { name: true } },
      },
    }),
    prisma.event.findMany({
      where: {
        ...filter,
        createdAt: { gte: since },
        type: { in: ["purchase", "custom", "web_vital"] },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        visitor: { select: { id: true, pseudonym: true } },
        site: { select: { name: true } },
        session: { select: { utmSource: true, referrer: true } },
      },
    }),
    prisma.visitor.findMany({
      where: { ...filter, firstSeenAt: { gte: since } },
      orderBy: { firstSeenAt: "desc" },
      take: limit,
      select: { id: true, pseudonym: true, firstSeenAt: true, site: { select: { name: true } } },
    }),
    prisma.site.findMany({ select: { id: true, name: true } }),
  ]);

  type ActivityItem = {
    id: string;
    type: "pageview" | "purchase" | "event" | "new_visitor";
    at: string;
    pseudonym: string;
    visitorId: string;
    siteName: string;
    detail: string;
    source?: string;
    amount?: number;
  };

  const items: ActivityItem[] = [];

  for (const pv of pageViews) {
    items.push({
      id: `pv-${pv.id}`,
      type: "pageview",
      at: pv.enteredAt.toISOString(),
      pseudonym: pv.visitor.pseudonym,
      visitorId: pv.visitor.id,
      siteName: pv.site.name,
      detail: pv.path,
    });
  }

  for (const e of events) {
    if (e.type === "purchase") {
      items.push({
        id: `ev-${e.id}`,
        type: "purchase",
        at: e.createdAt.toISOString(),
        pseudonym: e.visitor.pseudonym,
        visitorId: e.visitor.id,
        siteName: e.site.name,
        detail: e.name || "Purchase",
        source: e.session?.utmSource || normalizeReferrer(e.session?.referrer),
        amount: (e.amountCents || 0) / 100,
      });
    } else if (e.type === "custom" && e.name !== "web_vital") {
      items.push({
        id: `ev-${e.id}`,
        type: "event",
        at: e.createdAt.toISOString(),
        pseudonym: e.visitor.pseudonym,
        visitorId: e.visitor.id,
        siteName: e.site.name,
        detail: e.name,
      });
    }
  }

  for (const v of visitors) {
    items.push({
      id: `nv-${v.id}`,
      type: "new_visitor",
      at: v.firstSeenAt.toISOString(),
      pseudonym: v.pseudonym,
      visitorId: v.id,
      siteName: v.site.name,
      detail: "Nouveau visiteur",
    });
  }

  items.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return NextResponse.json({
    items: items.slice(0, limit),
    sites: sites.length,
  });
}
