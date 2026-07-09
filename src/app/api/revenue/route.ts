import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = auth.slice(7);
  const site = await prisma.site.findUnique({ where: { apiKey } });
  if (!site) {
    return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
  }

  const body = await request.json();
  const { visitorId, type, name, amountCents, currency, metadata } = body;

  if (!visitorId || !type || !name) {
    return NextResponse.json({ error: "visitorId, type, name required" }, { status: 400 });
  }

  const visitor = await prisma.visitor.findUnique({
    where: { siteId_id: { siteId: site.id, id: visitorId } },
  });

  if (!visitor) {
    return NextResponse.json(
      { error: "Visitor not found — ensure track.js is installed" },
      { status: 404 }
    );
  }

  const event = await prisma.event.create({
    data: {
      siteId: site.id,
      visitorId,
      type,
      name,
      amountCents: amountCents ?? null,
      currency: currency ?? "EUR",
      metadata: metadata ? JSON.stringify(metadata) : null,
      source: "api",
    },
  });

  await prisma.visitor.update({
    where: { siteId_id: { siteId: site.id, id: visitorId } },
    data: { lastSeenAt: new Date() },
  });

  return NextResponse.json({ ok: true, eventId: event.id });
}
