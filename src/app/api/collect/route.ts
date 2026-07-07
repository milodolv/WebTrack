import { NextRequest, NextResponse } from "next/server";
import { EventType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { resolveGeo, getClientIp, fingerprintFromRequest } from "@/lib/geo";
import { parseUserAgent } from "@/lib/ua";
import { generateDisplayName } from "@/lib/names";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

interface CollectPayload {
  type: string;
  page_path?: string;
  event_name?: string;
  revenue_amount?: number;
  metadata?: Record<string, unknown>;
  session_token?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  screen_width?: number;
  screen_height?: number;
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const siteId = request.nextUrl.searchParams.get("site");
    if (!siteId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const site = await prisma.site.findUnique({ where: { trackingId: siteId } });
    if (!site) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    const body = (await request.json()) as CollectPayload;
    const ip = getClientIp(request);
    const userAgent = request.headers.get("user-agent") || "";
    const now = new Date();

    const [geo, ua] = await Promise.all([
      resolveGeo(ip),
      Promise.resolve(parseUserAgent(userAgent)),
    ]);

    const fingerprint = fingerprintFromRequest(ip, userAgent);
    const sessionToken = body.session_token || `anon_${fingerprint}_${Date.now()}`;

    let session = await prisma.session.findFirst({
      where: {
        siteId: site.id,
        sessionToken,
        lastSeen: { gte: new Date(now.getTime() - SESSION_TIMEOUT_MS) },
      },
    });

    if (!session) {
      let visitor = await prisma.visitor.findUnique({
        where: { siteId_fingerprint: { siteId: site.id, fingerprint } },
      });

      if (!visitor) {
        visitor = await prisma.visitor.create({
          data: {
            siteId: site.id,
            fingerprint,
            displayName: generateDisplayName(),
          },
        });
      } else {
        await prisma.visitor.update({
          where: { id: visitor.id },
          data: { lastSeen: now, totalSessions: { increment: 1 } },
        });
      }

      session = await prisma.session.create({
        data: {
          siteId: site.id,
          sessionToken,
          visitorId: visitor.id,
          country: geo.country,
          city: geo.city,
          lat: geo.lat,
          lng: geo.lng,
          device: ua.device,
          browser: ua.browser,
          os: ua.os,
          referrerRaw: body.referrer || null,
          utmSource: body.utm_source || null,
          utmMedium: body.utm_medium || null,
          utmCampaign: body.utm_campaign || null,
        },
      });
    } else {
      const durationSeconds = Math.floor(
        (now.getTime() - session.firstSeen.getTime()) / 1000
      );
      await prisma.session.update({
        where: { id: session.id },
        data: {
          lastSeen: now,
          durationSeconds,
          isBounce: false,
        },
      });

      if (session.visitorId) {
        await prisma.visitor.update({
          where: { id: session.visitorId },
          data: { lastSeen: now },
        });
      }
    }

    const eventType = (body.type as EventType) || EventType.pageview;
    const metadata: Prisma.InputJsonValue | undefined = body.metadata
      ? {
          ...body.metadata,
          ...(body.screen_width ? { screen_width: body.screen_width } : {}),
          ...(body.screen_height ? { screen_height: body.screen_height } : {}),
        }
      : body.screen_width
        ? { screen_width: body.screen_width, screen_height: body.screen_height }
        : undefined;

    await prisma.event.create({
      data: {
        sessionId: session.id,
        siteId: site.id,
        type: eventType,
        pagePath: body.page_path || null,
        eventName: body.event_name || null,
        revenueAmount: body.revenue_amount ?? null,
        metadata,
      },
    });

    if (body.revenue_amount && body.revenue_amount > 0 && session.visitorId) {
      await prisma.visitor.update({
        where: { id: session.visitorId },
        data: {
          totalRevenue: { increment: body.revenue_amount },
        },
      });
    }

    return NextResponse.json(
      { ok: true, session_token: sessionToken },
      {
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }
}
