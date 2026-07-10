"use client";

import Link from "next/link";
import { formatCurrency, timeAgo } from "@/lib/utils";
import { ReferrerLogo } from "@/components/ReferrerLogo";

interface VisitorProfileRowProps {
  id: string;
  pseudonym: string;
  avatarGradient: string;
  source?: string | null;
  country?: string | null;
  lastSeenAt: string;
  revenue: number;
  href: string;
}

export function VisitorProfileRow({
  pseudonym,
  avatarGradient,
  source,
  country,
  lastSeenAt,
  revenue,
  href,
}: VisitorProfileRowProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-xl px-4 py-3.5 transition-all hover:bg-white/[0.03]"
    >
      <div
        className="h-11 w-11 shrink-0 rounded-full ring-1 ring-white/10 transition-all group-hover:ring-trace-accent/30"
        style={{ background: avatarGradient }}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-white">{pseudonym}</p>
        <div className="mt-0.5 flex items-center gap-2">
          {source && (
            <>
              <ReferrerLogo name={source} size={16} className="!h-4 !w-4 !rounded-md" />
              <span className="text-xs text-trace-muted">{source}</span>
            </>
          )}
          {!source && country && (
            <span className="text-xs text-trace-muted">{country}</span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {revenue > 0 ? (
          <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-sm font-semibold text-emerald-400">
            {formatCurrency(revenue)}
          </span>
        ) : (
          <span className="text-sm font-medium text-trace-muted">{formatCurrency(0)}</span>
        )}
        <span className="text-[11px] text-trace-muted">{timeAgo(lastSeenAt)}</span>
      </div>
    </Link>
  );
}
