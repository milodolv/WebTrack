import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getDateRangeBounds,
  getCustomDateRangeBounds,
  type DateRange,
} from "@/lib/utils";
import {
  experienceScore,
  gradeFromScore,
  parseWebVitalMetadata,
  vitalStatus,
} from "@/lib/performance";

function siteFilter(siteId: string) {
  return siteId === "all" ? {} : { siteId };
}

function p75(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.ceil(sorted.length * 0.75) - 1;
  return sorted[Math.max(0, idx)];
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const siteId = params.get("siteId") || params.get("site_id");
  const range = (params.get("range") || "7d") as DateRange;
  const startParam = params.get("start");
  const endParam = params.get("end");

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const bounds =
    startParam && endParam
      ? getCustomDateRangeBounds(startParam, endParam)
      : getDateRangeBounds(range === "custom" ? "7d" : range);
  const { start, end } = bounds;
  const filter = siteFilter(siteId);

  const events = await prisma.event.findMany({
    where: {
      ...filter,
      type: "web_vital",
      createdAt: { gte: start, lte: end },
    },
    select: { metadata: true },
  });

  const lcp: number[] = [];
  const cls: number[] = [];
  const inp: number[] = [];
  const fcp: number[] = [];
  const ttfb: number[] = [];
  const byPage = new Map<
    string,
    { lcp: number[]; cls: number[]; inp: number[]; fcp: number[]; ttfb: number[] }
  >();

  for (const e of events) {
    const meta = parseWebVitalMetadata(e.metadata);
    const path = meta.path || "/";
    if (!byPage.has(path)) {
      byPage.set(path, { lcp: [], cls: [], inp: [], fcp: [], ttfb: [] });
    }
    const bucket = byPage.get(path)!;
    if (meta.lcp != null) {
      lcp.push(meta.lcp);
      bucket.lcp.push(meta.lcp);
    }
    if (meta.cls != null) {
      cls.push(meta.cls);
      bucket.cls.push(meta.cls);
    }
    if (meta.inp != null) {
      inp.push(meta.inp);
      bucket.inp.push(meta.inp);
    }
    if (meta.fcp != null) {
      fcp.push(meta.fcp);
      bucket.fcp.push(meta.fcp);
    }
    if (meta.ttfb != null) {
      ttfb.push(meta.ttfb);
      bucket.ttfb.push(meta.ttfb);
    }
  }

  const vitals = {
    lcp: p75(lcp),
    cls: p75(cls),
    inp: p75(inp),
    fcp: p75(fcp),
    ttfb: p75(ttfb),
  };

  const score = experienceScore(vitals);
  const grade = gradeFromScore(score);

  const pages = Array.from(byPage.entries())
    .map(([path, data]) => {
      const pageVitals = {
        lcp: p75(data.lcp),
        cls: p75(data.cls),
        inp: p75(data.inp),
        fcp: p75(data.fcp),
        ttfb: p75(data.ttfb),
      };
      return {
        path,
        samples: Math.max(data.lcp.length, data.cls.length, data.inp.length),
        score: experienceScore(pageVitals),
        ...pageVitals,
      };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 20);

  return NextResponse.json({
    score,
    grade,
    samples: events.length,
    vitals: {
      lcp: vitals.lcp != null ? { value: vitals.lcp, status: vitalStatus(vitals.lcp, 2500, 4000) } : null,
      cls: vitals.cls != null ? { value: vitals.cls, status: vitalStatus(vitals.cls, 0.1, 0.25) } : null,
      inp: vitals.inp != null ? { value: vitals.inp, status: vitalStatus(vitals.inp, 200, 500) } : null,
      fcp: vitals.fcp != null ? { value: vitals.fcp, status: vitalStatus(vitals.fcp, 1800, 3000) } : null,
      ttfb: vitals.ttfb != null ? { value: vitals.ttfb, status: vitalStatus(vitals.ttfb, 800, 1800) } : null,
    },
    distribution: {
      good: score >= 90 ? Math.round((score / 100) * events.length) : Math.floor(events.length * 0.3),
      needs: score >= 50 && score < 90 ? Math.round(events.length * 0.4) : Math.floor(events.length * 0.4),
      poor: score < 50 ? Math.round(events.length * 0.3) : Math.max(0, events.length - Math.floor(events.length * 0.7)),
    },
    pages,
    period: { start: start.toISOString(), end: end.toISOString() },
  });
}
