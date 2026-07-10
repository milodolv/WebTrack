import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveGeo, getClientIp } from "@/lib/geo";
import { parseUserAgent } from "@/lib/ua";
import { generatePseudonym, avatarSeedFromId } from "@/lib/names";
import { parseRefSource } from "@/lib/utils";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

interface CollectPayload {
  siteKey: string;
  visitorId: string;
  type: "pageview" | "event";
  path?: string;
  eventName?: string;
  metadata?: Record<string, unknown>;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  screenW?: number;
  screenH?: number;
}

function isWebVital(body: CollectPayload) {
  return body.type === "event" && body.eventName === "web_vital";
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

async function getActiveSession(siteId: string, visitorId: string) {
  const cutoff = new Date(Date.now() - SESSION_TIMEOUT_MS);
  const session = await prisma.session.findFirst({
    where: {
      siteId,
      visitorId,
      OR: [
        { pageViews: { some: { enteredAt: { gte: cutoff } } } },
        { events: { some: { createdAt: { gte: cutoff } } } },
        { startedAt: { gte: cutoff } },
      ],
    },
    orderBy: { startedAt: "desc" },
    include: {
      pageViews: { orderBy: { enteredAt: "desc" }, take: 1 },
    },
  });
  return session;
}

async function closePreviousPageView(sessionId: string, now: Date) {
  const prev = await prisma.pageView.findFirst({
    where: { sessionId, durationSec: null },
    orderBy: { enteredAt: "desc" },
  });
  if (prev) {
    const durationSec = Math.max(
      1,
      Math.floor((now.getTime() - prev.enteredAt.getTime()) / 1000)
    );
    await prisma.pageView.update({
      where: { id: prev.id },
      data: { durationSec },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: CollectPayload;
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const text = await request.text();
      body = JSON.parse(text) as CollectPayload;
    }

    if (!body.siteKey || !body.visitorId) {
      return NextResponse.json({ ok: false }, { status: 400, headers: CORS_HEADERS });
    }

    const site = await prisma.site.findUnique({ where: { trackingKey: body.siteKey } });
    if (!site) {
      return NextResponse.json({ ok: false }, { status: 404, headers: CORS_HEADERS });
    }

    const ip = getClientIp(request);
    const userAgent = request.headers.get("user-agent") || "";
    const now = new Date();

    const [geo, ua] = await Promise.all([
      resolveGeo(ip),
      Promise.resolve(parseUserAgent(userAgent)),
    ]);

    let visitor = await prisma.visitor.findUnique({
      where: { siteId_id: { siteId: site.id, id: body.visitorId } },
    });

    if (!visitor) {
      visitor = await prisma.visitor.create({
        data: {
          id: body.visitorId,
          siteId: site.id,
          pseudonym: generatePseudonym(),
          avatarSeed: avatarSeedFromId(body.visitorId),
          country: geo.country,
          countryCode: geo.countryCode,
          city: geo.city,
          latitude: geo.latitude,
          longitude: geo.longitude,
        },
      });
    } else {
      await prisma.visitor.update({
        where: { siteId_id: { siteId: site.id, id: body.visitorId } },
        data: {
          lastSeenAt: now,
          country: visitor.country ?? geo.country,
          countryCode: visitor.countryCode ?? geo.countryCode,
          city: visitor.city ?? geo.city,
          latitude: visitor.latitude ?? geo.latitude,
          longitude: visitor.longitude ?? geo.longitude,
        },
      });
    }

    let session = await getActiveSession(site.id, body.visitorId);

    if (!session) {
      session = await prisma.session.create({
        data: {
          siteId: site.id,
          visitorId: body.visitorId,
          referrer: body.referrer || null,
          refSource: parseRefSource(body.referrer),
          utmSource: body.utmSource || null,
          utmMedium: body.utmMedium || null,
          utmCampaign: body.utmCampaign || null,
          browser: ua.browser,
          os: ua.os,
          deviceType: ua.deviceType,
        },
        include: { pageViews: true },
      });
    }

    const metadata = body.metadata
      ? JSON.stringify({
          ...body.metadata,
          ...(body.screenW ? { screenW: body.screenW, screenH: body.screenH } : {}),
        })
      : body.screenW
        ? JSON.stringify({ screenW: body.screenW, screenH: body.screenH })
        : null;

    if (body.type === "pageview") {
      await closePreviousPageView(session.id, now);
      await prisma.pageView.create({
        data: {
          siteId: site.id,
          visitorId: body.visitorId,
          sessionId: session.id,
          path: body.path || "/",
        },
      });
    } else {
      const eventType = isWebVital(body) ? "web_vital" : "custom";
      const eventName = isWebVital(body) ? "web_vital" : body.eventName || "event";
      const meta = isWebVital(body) && body.metadata
        ? JSON.stringify({ ...body.metadata, path: body.path || body.metadata.path })
        : metadata;

      await prisma.event.create({
        data: {
          siteId: site.id,
          visitorId: body.visitorId,
          sessionId: session.id,
          type: eventType,
          name: eventName,
          metadata: meta,
          source: "client",
        },
      });
    }

    const durationSec = Math.floor((now.getTime() - session.startedAt.getTime()) / 1000);
    await prisma.session.update({
      where: { id: session.id },
      data: { durationSec },
    });

    return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500, headers: CORS_HEADERS });
  }
}
