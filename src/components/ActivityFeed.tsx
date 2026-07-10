"use client";

import Link from "next/link";
import { formatCurrency, timeAgo } from "@/lib/utils";
import { ReferrerLogo } from "@/components/ReferrerLogo";

export interface ActivityItem {
  id: string;
  type: "pageview" | "purchase" | "event" | "new_visitor";
  at: string;
  pseudonym: string;
  visitorId: string;
  siteName: string;
  detail: string;
  source?: string;
  amount?: number;
}

const TYPE_META: Record<
  ActivityItem["type"],
  { icon: string; label: string; color: string }
> = {
  pageview: { icon: "👁", label: "Page vue", color: "text-sky-400" },
  purchase: { icon: "💰", label: "Achat", color: "text-emerald-400" },
  event: { icon: "⚡", label: "Event", color: "text-amber-400" },
  new_visitor: { icon: "✨", label: "Nouveau", color: "text-violet-400" },
};

interface ActivityFeedProps {
  items: ActivityItem[];
  siteId?: string;
  compact?: boolean;
}

export function ActivityFeed({ items, siteId, compact = false }: ActivityFeedProps) {
  return (
    <div className={compact ? "space-y-1" : "divide-y divide-white/[0.04]"}>
      {items.map((item) => {
        const meta = TYPE_META[item.type];
        return (
          <Link
            key={item.id}
            href={`/visitor/${item.visitorId}${siteId ? `?siteId=${siteId}` : ""}`}
            className={`group flex items-start gap-3 transition-colors hover:bg-white/[0.02] ${
              compact ? "rounded-lg px-3 py-2" : "px-5 py-3.5"
            }`}
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.04] text-sm ${meta.color}`}
            >
              {meta.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-medium text-white group-hover:text-trace-accent">
                  {item.pseudonym}
                </span>
                {item.source && (
                  <ReferrerLogo name={item.source} size={14} className="!h-3.5 !w-3.5 !rounded" />
                )}
                <span className="ml-auto shrink-0 text-[11px] text-trace-muted">
                  {timeAgo(item.at)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-trace-muted">
                <span className={meta.color}>{meta.label}</span>
                {" · "}
                {item.detail}
                {item.siteName && ` · ${item.siteName}`}
              </p>
            </div>
            {item.amount != null && item.amount > 0 && (
              <span className="shrink-0 rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                {formatCurrency(item.amount)}
              </span>
            )}
          </Link>
        );
      })}
      {items.length === 0 && (
        <p className="py-12 text-center text-sm text-trace-muted">Aucune activité récente</p>
      )}
    </div>
  );
}
