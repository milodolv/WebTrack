import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateTrackingId } from "@/lib/names";

export async function GET() {
  const sites = await prisma.site.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, domain: true, trackingId: true, createdAt: true },
  });
  return NextResponse.json(sites);
}

export async function POST(request: Request) {
  const { name, domain } = await request.json();
  if (!name || !domain) {
    return NextResponse.json({ error: "name and domain required" }, { status: 400 });
  }

  const site = await prisma.site.create({
    data: {
      name,
      domain,
      trackingId: generateTrackingId(),
    },
  });

  return NextResponse.json(site);
}
