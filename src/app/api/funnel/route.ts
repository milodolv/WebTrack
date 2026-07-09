import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDateRangeBounds, getCustomDateRangeBounds, normalizeReferrer, type DateRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const siteId = request.nextUrl.searchParams.get("siteId") || request.nextUrl.searchParams.get("site_id");
  const range = (request.nextUrl.searchParams.get("range") || "7d") as DateRange;
  const startParam = request.nextUrl.searchParams.get("start");
  const endParam = request.nextUrl.searchParams.get("end");
  const stepsParam = request.nextUrl.searchParams.get("steps");

  if (!siteId || !stepsParam) {
    return NextResponse.json({ error: "siteId and steps required" }, { status: 400 });
  }

  const steps = stepsParam.split(",").map((s) => s.trim()).filter(Boolean);
  if (steps.length < 2) {
    return NextResponse.json({ error: "At least 2 steps required" }, { status: 400 });
  }

  const { start, end } =
    range === "custom" && startParam && endParam
      ? getCustomDateRangeBounds(startParam, endParam)
      : startParam && endParam
        ? getCustomDateRangeBounds(startParam, endParam)
        : getDateRangeBounds(range === "custom" ? "7d" : range);

  const sessions = await prisma.session.findMany({
    where: { siteId, startedAt: { gte: start, lte: end } },
    include: {
      visitor: { select: { country: true } },
      pageViews: { orderBy: { enteredAt: "asc" }, select: { path: true } },
      events: { select: { name: true, type: true } },
    },
  });

  const funnelSteps: {
    step: string;
    people: number;
    rate: number;
    dropoff: number;
    dropoffRate: number;
    globalRate: number;
  }[] = [];
  let previousCount = 0;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const matching = sessions.filter((s) => sessionMatchesStep(s, steps, i, step));
    const people = new Set(matching.map((s) => s.visitorId)).size;
    const rate = i === 0 ? 100 : previousCount ? (people / previousCount) * 100 : 0;
    const dropoff = i === 0 ? 0 : previousCount - people;
    const dropoffRate = i === 0 ? 0 : previousCount ? (dropoff / previousCount) * 100 : 0;
    funnelSteps.push({
      step,
      people,
      rate: i === 0 ? 100 : rate,
      dropoff,
      dropoffRate,
      globalRate: 0,
    });
    previousCount = people;
  }

  const totalPeople = funnelSteps[0]?.people || 0;
  for (const fs of funnelSteps) {
    fs.globalRate = totalPeople ? (fs.people / totalPeople) * 100 : 0;
  }
  const converted = funnelSteps[funnelSteps.length - 1]?.people || 0;
  const globalConversion = totalPeople ? (converted / totalPeople) * 100 : 0;

  const convertedSessions = sessions.filter((s) =>
    steps.every((step, i) => sessionMatchesStep(s, steps, i, step))
  );

  const referrerCounts = new Map<string, number>();
  const referrerConversions = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const countryConversions = new Map<string, number>();

  for (const s of sessions) {
    const ref = s.utmSource || normalizeReferrer(s.referrer);
    const country = s.visitor.country || "Unknown";
    referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);
    countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
  }

  for (const s of convertedSessions) {
    const ref = s.utmSource || normalizeReferrer(s.referrer);
    const country = s.visitor.country || "Unknown";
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
}

function sessionMatchesStep(
  session: {
    pageViews: { path: string }[];
    events: { name: string; type: string }[];
    visitorId: string;
  },
  steps: string[],
  stepIndex: number,
  step: string
): boolean {
  const paths = session.pageViews.map((p) => p.path);
  const eventNames = session.events.map((e) => e.name);

  if (step.startsWith("event:")) {
    const eventName = step.slice(6);
    if (stepIndex === 0) return eventNames.some((n) => matchName(n, eventName));
    return steps.slice(0, stepIndex).every((ps, i) =>
      sessionMatchesStep(session, steps, i, ps)
    ) && eventNames.some((n) => matchName(n, eventName));
  }

  if (stepIndex === 0) return paths.some((p) => matchPath(p, step));

  let pathIdx = -1;
  for (let i = 0; i < stepIndex; i++) {
    const ps = steps[i];
    if (ps.startsWith("event:")) {
      if (!session.events.some((e) => matchName(e.name, ps.slice(6)))) return false;
      continue;
    }
    const found = paths.findIndex((p, j) => j > pathIdx && matchPath(p, ps));
    if (found === -1) return false;
    pathIdx = found;
  }
  return paths.some((p, j) => j > pathIdx && matchPath(p, step));
}

function matchPath(path: string, step: string): boolean {
  if (step === path) return true;
  if (step.endsWith("*") && path.startsWith(step.slice(0, -1))) return true;
  return path.startsWith(step + "/") || path.startsWith(step);
}

function matchName(name: string, step: string): boolean {
  return name.toLowerCase() === step.toLowerCase();
}
