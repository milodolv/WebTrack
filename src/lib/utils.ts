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

export type DateRange = "today" | "7d" | "30d";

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
    const days = 7;
    prevEnd.setTime(start.getTime() - 1);
    prevStart.setTime(start.getTime() - days * 24 * 60 * 60 * 1000);
  } else {
    start.setDate(start.getDate() - 30);
    const days = 30;
    prevEnd.setTime(start.getTime() - 1);
    prevStart.setTime(start.getTime() - days * 24 * 60 * 60 * 1000);
  }

  return { start, end, prevStart, prevEnd };
}

export function normalizeReferrer(referrer: string | null | undefined): string {
  if (!referrer) return "Direct";
  try {
    const url = new URL(referrer);
    const host = url.hostname.replace(/^www\./, "");
    const known: Record<string, string> = {
      "tiktok.com": "TikTok",
      "instagram.com": "Instagram",
      "l.instagram.com": "Instagram",
      "google.com": "Google",
      "google.fr": "Google",
      "facebook.com": "Facebook",
      "twitter.com": "Twitter",
      "x.com": "X",
      "linkedin.com": "LinkedIn",
      "youtube.com": "YouTube",
    };
    for (const [domain, label] of Object.entries(known)) {
      if (host.includes(domain)) return label;
    }
    return host;
  } catch {
    return referrer || "Direct";
  }
}
