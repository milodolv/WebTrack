"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface VisitorData {
  id: string;
  displayName: string;
  avatarGradient: string;
  site: { name: string; domain: string };
  country: string | null;
  acquisitionSource: string;
  firstSeen: string;
  lastSeen: string;
  totalSessions: number;
  totalRevenue: number;
  heatmap: { date: string; count: number }[][];
  sessions: {
    id: string;
    firstSeen: string;
    duration: number;
    country: string | null;
    device: string | null;
    browser: string | null;
    os: string | null;
    source: string;
    pages: { path: string; duration: number }[];
    events: { type: string; name: string | null; revenue: number | null; timestamp: string }[];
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
    const key = new Date(s.firstSeen).toISOString().slice(0, 10);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(s);
  }
  return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

export default function VisitorPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<VisitorData | null>(null);

  useEffect(() => {
    fetch(`/api/visitor/${id}`).then((r) => r.json()).then(setData);
  }, [id]);

  if (!data) {
    return <div className="card h-96 animate-pulse" />;
  }

  const maxHeat = Math.max(...data.heatmap.flat().map((d) => d.count), 1);
  const grouped = groupSessions(data.sessions);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4">
        <Link href="/dashboard" className="text-sm text-trace-muted hover:text-trace-text">
          ← Dashboard
        </Link>

        <div className="card p-5">
          <div
            className="mx-auto h-20 w-20 rounded-full"
            style={{ background: data.avatarGradient }}
          />
          <h1 className="mt-4 text-center text-xl font-bold">{data.displayName}</h1>
          <p className="text-center text-sm text-trace-muted">{data.country || "Unknown"}</p>
        </div>

        <div className="card space-y-3 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-trace-muted">Source</span>
            <span>{data.acquisitionSource}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-trace-muted">First seen</span>
            <span>{new Date(data.firstSeen).toLocaleDateString("fr-FR")}</span>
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
          <h2 className="mb-3 text-xs font-medium uppercase text-trace-muted">Activité (6 mois)</h2>
          <div className="flex gap-[3px] overflow-x-auto">
            {data.heatmap.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} events`}
                    className="h-3 w-3 rounded-sm"
                    style={{
                      background:
                        day.count === 0
                          ? "#1e1e2e"
                          : `rgba(59, 130, 246, ${0.2 + (day.count / maxHeat) * 0.8})`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-2">
        {grouped.map(([date, sessions]) => (
          <div key={date}>
            <h2 className="mb-3 text-sm font-medium text-trace-muted">{formatDay(date)}</h2>
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="card p-4">
                  <div className="flex items-center gap-3 text-xs text-trace-muted">
                    <span>{new Date(s.firstSeen).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                    <span>{formatDuration(s.duration)}</span>
                    <span>{s.device} · {s.browser}</span>
                    <span>{s.source}</span>
                  </div>

                  <div className="mt-3 space-y-1">
                    {s.pages.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span className="font-mono text-trace-blue">{p.path}</span>
                        <span className="text-xs text-trace-muted">{formatDuration(p.duration)}</span>
                      </div>
                    ))}
                  </div>

                  {s.events.length > 0 && (
                    <div className="mt-3 space-y-1 border-t border-trace-border pt-3">
                      {s.events.map((e, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400">
                            {e.type}
                          </span>
                          {e.name && <span>{e.name}</span>}
                          {e.revenue != null && (
                            <span className="font-medium text-emerald-400">{formatCurrency(e.revenue)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
