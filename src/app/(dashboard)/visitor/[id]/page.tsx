"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface VisitorData {
  id: string;
  siteId: string;
  pseudonym: string;
  avatarGradient: string;
  site: { name: string; domain: string };
  country: string | null;
  acquisitionSource: string;
  firstSeenAt: string;
  lastSeenAt: string;
  totalSessions: number;
  totalRevenue: number;
  heatmap: { date: string; count: number }[][];
  sessions: {
    id: string;
    startedAt: string;
    duration: number;
    country: string | null;
    deviceType: string | null;
    browser: string | null;
    os: string | null;
    source: string;
    pages: { path: string; duration: number; enteredAt: string }[];
    events: {
      id: string;
      type: string;
      name: string;
      amount: number | null;
      metadata: Record<string, unknown> | null;
      source: string;
      createdAt: string;
    }[];
  }[];
}

function formatDay(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function groupSessions(sessions: VisitorData["sessions"]) {
  const groups = new Map<string, typeof sessions>();
  for (const s of sessions) {
    const key = new Date(s.startedAt).toISOString().slice(0, 10);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(s);
  }
  return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

function deviceIcon(type: string | null) {
  if (type === "mobile") return "📱";
  if (type === "tablet") return "📟";
  return "💻";
}

export default function VisitorPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const siteId = searchParams.get("siteId");
  const [data, setData] = useState<VisitorData | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const qs = siteId ? `?siteId=${siteId}` : "";
    fetch(`/api/visitors/${id}${qs}`).then((r) => r.json()).then(setData);
  }, [id, siteId]);

  if (!data) {
    return <div className="card h-96 animate-pulse" />;
  }

  const maxHeat = Math.max(...data.heatmap.flat().map((d) => d.count), 1);
  const grouped = groupSessions(data.sessions);

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Link href="/dashboard" className="text-sm text-trace-muted hover:text-trace-text">
          ← Dashboard
        </Link>

        <div className="card p-6">
          <div
            className="mx-auto h-24 w-24 rounded-full shadow-glow"
            style={{ background: data.avatarGradient }}
          />
          <h1 className="mt-4 text-center text-xl font-bold">{data.pseudonym}</h1>
          <p className="text-center text-sm text-trace-muted">
            {deviceIcon(data.sessions[0]?.deviceType)} {data.country || "Unknown"}
          </p>
        </div>

        <div className="card space-y-4 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-trace-muted">First seen</span>
            <span>{new Date(data.firstSeenAt).toLocaleDateString("fr-FR")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-trace-muted">Sessions</span>
            <span>{data.totalSessions}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-trace-muted">Revenue</span>
            <span className="font-medium text-emerald-400">{formatCurrency(data.totalRevenue)}</span>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-trace-muted">
            Activité
          </h2>
          <div className="flex gap-[3px] overflow-x-auto">
            {data.heatmap.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count}`}
                    className="h-3 w-3 rounded-sm"
                    style={{
                      background:
                        day.count === 0
                          ? "#1c1c28"
                          : `rgba(124, 111, 240, ${0.15 + (day.count / maxHeat) * 0.85})`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8 lg:col-span-2">
        {grouped.map(([date, sessions]) => (
          <div key={date}>
            <h2 className="mb-4 text-sm font-medium text-trace-muted">{formatDay(date)}</h2>
            <div className="space-y-4">
              {sessions.map((s) => (
                <div key={s.id} className="card p-5">
                  <div className="flex items-center gap-3 text-xs text-trace-muted">
                    <span>
                      {new Date(s.startedAt).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span>{formatDuration(s.duration)}</span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {s.pages.map((p, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <span className="text-trace-muted">👁</span>
                        <span className="font-mono text-trace-accent">{p.path}</span>
                        <span className="text-xs text-trace-muted">{formatDuration(p.duration)}</span>
                      </div>
                    ))}
                  </div>

                  {s.events.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-trace-border pt-4">
                      {s.events.map((e) => (
                        <div key={e.id}>
                          <button
                            onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                            className="flex w-full items-center gap-3 text-sm"
                          >
                            <span className="text-emerald-400">$</span>
                            <span className="font-medium">{e.name}</span>
                            {e.amount != null && (
                              <span className="text-emerald-400">{formatCurrency(e.amount)}</span>
                            )}
                            {e.metadata && (
                              <span className="ml-auto text-xs text-trace-muted">▾</span>
                            )}
                          </button>
                          {expanded === e.id && e.metadata && (
                            <pre className="mt-2 rounded-lg bg-trace-bg p-3 text-xs text-trace-muted">
                              {JSON.stringify(e.metadata, null, 2)}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-3 border-t border-trace-border pt-3 text-xs text-trace-muted">
                    <span>↗ {s.source}</span>
                    <span>{s.browser}</span>
                    <span>{s.deviceType}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
