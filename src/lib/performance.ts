/** Core Web Vitals scoring (Google thresholds) */

export function scoreMetric(value: number, good: number, poor: number, lowerIsBetter = true): number {
  if (lowerIsBetter) {
    if (value <= good) return 100;
    if (value >= poor) return 0;
    return Math.round(100 - ((value - good) / (poor - good)) * 100);
  }
  if (value >= good) return 100;
  if (value <= poor) return 0;
  return Math.round(((value - poor) / (good - poor)) * 100);
}

export function scoreLCP(ms: number) {
  return scoreMetric(ms, 2500, 4000);
}

export function scoreCLS(cls: number) {
  return scoreMetric(cls, 0.1, 0.25);
}

export function scoreINP(ms: number) {
  return scoreMetric(ms, 200, 500);
}

export function scoreFCP(ms: number) {
  return scoreMetric(ms, 1800, 3000);
}

export function scoreTTFB(ms: number) {
  return scoreMetric(ms, 800, 1800);
}

export function experienceScore(vitals: {
  lcp?: number | null;
  cls?: number | null;
  inp?: number | null;
  fcp?: number | null;
  ttfb?: number | null;
}): number {
  const scores: number[] = [];
  if (vitals.lcp != null) scores.push(scoreLCP(vitals.lcp));
  if (vitals.cls != null) scores.push(scoreCLS(vitals.cls));
  if (vitals.inp != null) scores.push(scoreINP(vitals.inp));
  if (vitals.fcp != null) scores.push(scoreFCP(vitals.fcp));
  if (vitals.ttfb != null) scores.push(scoreTTFB(vitals.ttfb));
  if (!scores.length) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function gradeFromScore(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 50) return "C";
  return "D";
}

export function vitalStatus(value: number, good: number, poor: number, lowerIsBetter = true): "good" | "needs" | "poor" {
  if (lowerIsBetter) {
    if (value <= good) return "good";
    if (value >= poor) return "poor";
    return "needs";
  }
  if (value >= good) return "good";
  if (value <= poor) return "poor";
  return "needs";
}

export interface WebVitalMetadata {
  lcp?: number;
  cls?: number;
  inp?: number;
  fcp?: number;
  ttfb?: number;
  path?: string;
}

export function parseWebVitalMetadata(raw: string | null): WebVitalMetadata {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as WebVitalMetadata;
  } catch {
    return {};
  }
}
