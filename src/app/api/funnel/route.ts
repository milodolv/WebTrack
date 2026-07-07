import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getDateRangeBounds, normalizeReferrer, type DateRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const siteId = request.nextUrl.searchParams.get("site_id");
    const range = (request.nextUrl.searchParams.get("range") || "7d") as DateRange;
    const stepsParam = request.nextUrl.searchParams.get("steps");

    if (!siteId || !stepsParam) {
      return NextResponse.json({ error: "site_id and steps required" }, { status: 400 });
    }

    const steps = stepsParam.split(",").map((s) => s.trim()).filter(Boolean);
    if (steps.length < 2) {
      return NextResponse.json({ error: "At least 2 steps required" }, { status: 400 });
    }

    const { start, end } = getDateRangeBounds(range);

    const sessions = await prisma.session.findMany({
      where: { siteId, firstSeen: { gte: start, lte: end } },
      include: {
        events: {
          where: { type: "pageview" },
          orderBy: { timestamp: "asc" },
          select: { pagePath: true },
        },
      },
    });

    const funnelSteps: { step: string; people: number; rate: number }[] = [];
    let previousCount = 0;

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const matching = sessions.filter((s) => {
        const paths = s.events.map((e) => e.pagePath || "/");
        if (i === 0) return paths.some((p) => matchPath(p, step));
        const prevSteps = steps.slice(0, i);
        let idx = -1;
        for (const ps of prevSteps) {
          const found = paths.findIndex((p, j) => j > idx && matchPath(p, ps));
          if (found === -1) return false;
          idx = found;
        }
        return paths.some((p, j) => j > idx && matchPath(p, step));
      });

      const people = matching.length;
      const rate = i === 0 ? 100 : previousCount ? (people / previousCount) * 100 : 0;
      funnelSteps.push({ step, people, rate: i === 0 ? 100 : rate });
      previousCount = people;
    }

    const totalPeople = funnelSteps[0]?.people || 0;
    const converted = funnelSteps[funnelSteps.length - 1]?.people || 0;
    const globalConversion = totalPeople ? (converted / totalPeople) * 100 : 0;

    const matchingSessions = sessions.filter((s) => {
      const paths = s.events.map((e) => e.pagePath || "/");
      return steps.every((step, i) => {
        if (i === 0) return paths.some((p) => matchPath(p, step));
        const prevSteps = steps.slice(0, i);
        let idx = -1;
        for (const ps of prevSteps) {
          const found = paths.findIndex((p, j) => j > idx && matchPath(p, ps));
          if (found === -1) return false;
          idx = found;
        }
        return paths.some((p, j) => j > idx && matchPath(p, step));
      });
    });

    const referrerCounts = new Map<string, number>();
    const referrerConversions = new Map<string, number>();
    const countryCounts = new Map<string, number>();
    const countryConversions = new Map<string, number>();

    for (const s of sessions) {
      const ref = s.utmSource || normalizeReferrer(s.referrerRaw);
      const country = s.country || "Unknown";
      referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    }

    for (const s of matchingSessions) {
      const ref = s.utmSource || normalizeReferrer(s.referrerRaw);
      const country = s.country || "Unknown";
      referrerConversions.set(ref, (referrerConversions.get(ref) || 0) + 1);
      countryConversions.set(country, (countryConversions.get(country) || 0) + 1);
    }

    const referrers = Array.from(referrerCounts.entries())
      .map(([name, people]) => ({
        name,
        people,
        conversions: referrerConversions.get(name) || 0,
      }))
      .sort((a, b) => b.people - a.people)
      .slice(0, 10);

    const countries = Array.from(countryCounts.entries())
      .map(([name, people]) => ({
        name,
        people,
        conversions: countryConversions.get(name) || 0,
      }))
      .sort((a, b) => b.people - a.people)
      .slice(0, 10);

    return NextResponse.json({
      steps: funnelSteps,
      totalPeople,
      globalConversion,
      referrers,
      countries,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

function matchPath(path: string, step: string): boolean {
  if (step === path) return true;
  if (step.endsWith("*") && path.startsWith(step.slice(0, -1))) return true;
  return path === step || path.startsWith(step + "/") || path.startsWith(step);
}
