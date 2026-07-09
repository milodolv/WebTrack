"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { cn, type DateRange, type PeriodSelection, formatPeriodLabel } from "@/lib/utils";

const PRESETS: { value: DateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
];

interface DateRangePickerProps {
  value: PeriodSelection;
  onChange: (period: PeriodSelection) => void;
  className?: string;
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function resetPicker(
  onChange: (p: PeriodSelection) => void,
  setDraftStart: (v: string | null) => void,
  setSelecting: (v: "start" | "end") => void,
  setOpen: (v: boolean) => void
) {
  onChange({ range: "7d" });
  setDraftStart(null);
  setSelecting("start");
  setOpen(false);
}

export function DateRangePicker({ value, onChange, className }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [selecting, setSelecting] = useState<"start" | "end">("start");
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDivElement>(null);

  const handleReset = () => resetPicker(onChange, setDraftStart, setSelecting, setOpen);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 8,
        left: Math.max(8, rect.right - 288),
      });
    }
  }, [open]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(firstDay === 0 ? 6 : firstDay - 1).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const handleDayClick = (day: number) => {
    const dateStr = toDateStr(year, month, day);
    if (selecting === "start") {
      setDraftStart(dateStr);
      setSelecting("end");
    } else {
      const start = draftStart || dateStr;
      const end = dateStr;
      const [s, e] = start <= end ? [start, end] : [end, start];
      onChange({ range: "custom", start: s, end: e });
      setDraftStart(null);
      setSelecting("start");
      setOpen(false);
    }
  };

  const isInRange = (day: number) => {
    const d = toDateStr(year, month, day);
    const start = value.range === "custom" ? value.start : draftStart;
    const end = value.range === "custom" ? value.end : null;
    if (!start) return false;
    if (!end) return d === start;
    return d >= start && d <= end;
  };

  const isRangeEdge = (day: number) => {
    const d = toDateStr(year, month, day);
    return d === value.start || d === value.end || d === draftStart;
  };

  const calendar = open ? (
    <div
      ref={ref}
      className="fixed z-[9999] w-72 rounded-2xl border border-trace-border bg-trace-card p-4 shadow-2xl"
      style={{ top: pos.top, left: pos.left }}
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="rounded-lg px-2 py-1 text-sm text-trace-muted hover:bg-trace-border"
        >
          ‹
        </button>
        <span className="text-sm font-medium capitalize">
          {viewDate.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
        </span>
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="rounded-lg px-2 py-1 text-sm text-trace-muted hover:bg-trace-border"
        >
          ›
        </button>
      </div>

      <p className="mb-2 text-center text-[10px] text-trace-muted">
        {selecting === "start" ? "① Choisissez la date de début" : "② Choisissez la date de fin"}
      </p>

      <div className="mb-1 grid grid-cols-7 gap-0.5 text-center text-[10px] text-trace-muted">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span key={`${d}-${i}`}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, i) =>
          day ? (
            <button
              key={i}
              type="button"
              onClick={() => handleDayClick(day)}
              className={cn(
                "h-8 rounded-lg text-xs transition-all",
                isRangeEdge(day)
                  ? "bg-trace-accent font-bold text-white"
                  : isInRange(day)
                    ? "bg-trace-accent/25 text-trace-text"
                    : "text-trace-muted hover:bg-trace-border hover:text-trace-text"
              )}
            >
              {day}
            </button>
          ) : (
            <span key={i} />
          )
        )}
      </div>

      {value.range === "custom" && value.start && value.end && (
        <p className="mt-3 text-center text-[10px] text-trace-accent">
          {formatPeriodLabel(value)}
        </p>
      )}

      <button
        type="button"
        onClick={handleReset}
        className="mt-3 w-full rounded-lg border border-trace-border py-2 text-xs text-trace-muted transition-colors hover:border-red-400/40 hover:text-red-400"
      >
        ↺ Réinitialiser la période
      </button>
    </div>
  ) : null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex gap-1 rounded-xl border border-trace-border bg-trace-card p-1">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onChange({ range: p.value })}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              value.range === p.value
                ? "bg-trace-accent text-white shadow-sm"
                : "text-trace-muted hover:text-trace-text"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all",
          value.range === "custom"
            ? "border-trace-accent/50 bg-trace-accent/10 text-trace-accent"
            : "border-trace-border bg-trace-card text-trace-muted hover:border-trace-accent/30"
        )}
      >
        <span>📅</span>
        <span>{value.range === "custom" ? formatPeriodLabel(value) : "Période custom"}</span>
      </button>

      {value.range === "custom" && (
        <button
          type="button"
          onClick={handleReset}
          title="Réinitialiser"
          className="rounded-xl border border-trace-border bg-trace-card px-2.5 py-2 text-xs text-trace-muted transition-colors hover:border-red-400/40 hover:text-red-400"
        >
          ↺
        </button>
      )}

      {typeof document !== "undefined" && calendar && createPortal(calendar, document.body)}
    </div>
  );
}
