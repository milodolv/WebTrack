import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateTrackingId } from "@/lib/names";

export async function GET() {
  try {
    await requireAuth();
    const sites = await prisma.site.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, domain: true, trackingId: true, createdAt: true },
    });
    return NextResponse.json(sites);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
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
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
