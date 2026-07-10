import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("fr-FR");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function variation(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return ((current - previous) / previous) * 100;
}

export type DateRange = "today" | "7d" | "30d" | "custom";

export interface PeriodSelection {
  range: DateRange;
  start?: string;
  end?: string;
}

export function getDateRangeBounds(range: DateRange): {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
} {
  const end = new Date();
  const start = new Date();
  const prevEnd = new Date();
  const prevStart = new Date();

  if (range === "today") {
    start.setHours(0, 0, 0, 0);
    prevEnd.setDate(prevEnd.getDate() - 1);
    prevEnd.setHours(23, 59, 59, 999);
    prevStart.setDate(prevStart.getDate() - 1);
    prevStart.setHours(0, 0, 0, 0);
  } else if (range === "7d") {
    start.setDate(start.getDate() - 7);
    start.setHours(0, 0, 0, 0);
    const days = 7;
    prevEnd.setTime(start.getTime() - 1);
    prevStart.setTime(start.getTime() - days * 24 * 60 * 60 * 1000);
  } else if (range === "30d") {
    start.setDate(start.getDate() - 30);
    start.setHours(0, 0, 0, 0);
    const days = 30;
    prevEnd.setTime(start.getTime() - 1);
    prevStart.setTime(start.getTime() - days * 24 * 60 * 60 * 1000);
  }

  return { start, end, prevStart, prevEnd };
}

export function getCustomDateRangeBounds(startStr: string, endStr: string): {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
} {
  const start = new Date(startStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endStr);
  end.setHours(23, 59, 59, 999);

  const durationMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);
  prevStart.setHours(0, 0, 0, 0);

  return { start, end, prevStart, prevEnd };
}

export function isSameDayRange(start: Date, end: Date): boolean {
  return start.toDateString() === end.toDateString();
}

export function formatPeriodLabel(period: PeriodSelection): string {
  if (period.range === "custom" && period.start && period.end) {
    const s = new Date(period.start).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const e = new Date(period.end).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    return `${s} → ${e}`;
  }
  if (period.range === "today") return "Aujourd'hui";
  if (period.range === "7d") return "7 derniers jours";
  return "30 derniers jours";
}

const REF_SOURCE_MAP: [string, string][] = [
  ["google.", "google"],
  ["tiktok.com", "tiktok"],
  ["instagram.com", "instagram"],
  ["l.instagram.com", "instagram"],
  ["facebook.com", "facebook"],
  ["twitter.com", "twitter"],
  ["x.com", "twitter"],
  ["linkedin.com", "linkedin"],
  ["youtube.com", "youtube"],
  ["chat.openai.com", "chatgpt"],
  ["chatgpt.com", "chatgpt"],
  ["bing.com", "bing"],
  ["yahoo.com", "yahoo"],
  ["reddit.com", "reddit"],
  ["pinterest.com", "pinterest"],
];

export function parseRefSource(referrer: string | null | undefined): string {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    for (const [pattern, source] of REF_SOURCE_MAP) {
      if (host.includes(pattern)) return source;
    }
    return host;
  } catch {
    return "direct";
  }
}

export function normalizeReferrer(referrer: string | null | undefined): string {
  const source = parseRefSource(referrer);
  const labels: Record<string, string> = {
    direct: "Direct",
    google: "Google",
    tiktok: "TikTok",
    instagram: "Instagram",
    facebook: "Facebook",
    twitter: "X",
    linkedin: "LinkedIn",
    youtube: "YouTube",
    chatgpt: "ChatGPT",
    bing: "Bing",
    yahoo: "Yahoo",
    reddit: "Reddit",
    pinterest: "Pinterest",
  };
  return labels[source] || source;
}

export function formatCents(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function timeAgo(date: string | Date): string {
  const sec = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (sec < 60) return "now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
