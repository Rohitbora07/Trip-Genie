"use client";

import React from "react";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Hotel,
  Landmark,
  MapPin,
  Ticket,
  Train,
  Trash2,
  Trees,
  Utensils,
} from "lucide-react";
import { formatCurrencyAmount } from "@/lib/utils";
import type { Activity } from "@/types/api";

interface ActivityCardProps {
  activity: Activity;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete?: () => void;
}

const CATS = [
  {
    re: /flight|airport|train|metro|station|bus|cab|transfer|taxi|ferry/,
    label: "Travel",
    Icon: Train,
    color: "#4A6670",
  },
  {
    re: /breakfast|lunch|dinner|food|cafe|café|thali|chai|restaurant|street|market|brunch/,
    label: "Food",
    Icon: Utensils,
    color: "#B85D38",
  },
  {
    re: /hotel|check-in|check in|haveli|resort|stay|homestay/,
    label: "Stay",
    Icon: Hotel,
    color: "#6B5B6E",
  },
  {
    re: /fort|palace|temple|mandir|ghat|museum|monument|tomb|mosque|church|gate|heritage|ruin/,
    label: "Sights",
    Icon: Landmark,
    color: "#8A5A2B",
  },
  {
    re: /lake|beach|trek|park|valley|falls|waterfall|hike|garden|sunset|sunrise|river|backwater/,
    label: "Outdoors",
    Icon: Trees,
    color: "#2F6B4F",
  },
];

export function ActivityCard({
  activity,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onDelete,
}: ActivityCardProps) {
  const time = (s?: string | null) => {
    if (!s) return "";
    const parsed = new Date(s);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed
      .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
      .replace(/\s+/g, "");
  };
  const text = `${activity.title} ${activity.description || ""}`.toLowerCase();
  const cat =
    CATS.find((c) => c.re.test(text)) ?? { label: "Experience", Icon: Camera, color: "#17382B" };
  const cancelled = activity.status === "CANCELLED";
  const confirmed = activity.status === "CONFIRMED";
  const cost = Number(activity.estimatedCost) || 0;
  const arrow =
    "p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] disabled:opacity-30 disabled:pointer-events-none transition-colors";

  return (
    <div className="animate-fade-up relative flex items-start gap-4 sm:gap-6 group">
      <div className="flex flex-col items-center shrink-0 w-16 sm:w-20 pt-2">
        <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--ink-primary)]">
          {time(activity.startTime) || "—:—"}
        </span>
        {activity.endTime && (
          <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
            {time(activity.endTime)}
          </span>
        )}
        <span
          className="mt-2 z-10 w-4 h-4 rounded-full border-[3px] border-[var(--surface-card)] shadow transition-transform duration-300 group-hover:scale-150"
          style={{ background: cancelled ? "#9B3B2E" : cat.color }}
        />
      </div>

      <div
        className={`flex-1 relative overflow-hidden rounded-2xl border bg-[var(--surface-card)] pl-5 pr-4 sm:pr-5 py-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
          cancelled ? "opacity-60 border-[var(--status-cancelled-border)]" : "border-[var(--border-default)] shadow-sm"
        }`}
      >
        <span className="absolute left-0 inset-y-0 w-1.5" style={{ background: cat.color }} />
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-xl grid place-items-center shrink-0 text-white transition-transform duration-500 group-hover:rotate-12"
              style={{ background: cat.color }}
            >
              <cat.Icon className="w-4 h-4" />
            </span>
            <span
              className="text-[11px] uppercase tracking-[0.2em] font-medium"
              style={{ color: cat.color }}
            >
              {cat.label}
            </span>
            {(confirmed || cancelled) && (
              <span
                className={`text-[10px] rounded-full px-2 py-0.5 border ${
                  cancelled
                    ? "bg-[var(--status-cancelled-bg)] text-[var(--status-cancelled-text)] border-[var(--status-cancelled-border)]"
                    : "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border-[var(--status-confirmed-border)]"
                }`}
              >
                {cancelled ? "Cancelled" : "Confirmed"}
              </span>
            )}
            {activity.bookingReference && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-[var(--ink-secondary)]">
                <Ticket className="w-3 h-3" />
                {activity.bookingReference}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <div className="flex border border-[var(--border-default)] rounded-lg overflow-hidden bg-[var(--surface-muted)]">
              <button
                type="button"
                onClick={onMoveUp}
                disabled={isFirst}
                title="Move earlier"
                className={arrow}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={isLast}
                title="Move later"
                className={`${arrow} border-l border-[var(--border-default)]`}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                title="Remove"
                className="p-1.5 rounded-lg text-[var(--ink-tertiary)] hover:text-[var(--status-cancelled-text)] hover:bg-[var(--status-cancelled-bg)] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <h4
          className={`mt-3 font-serif text-xl sm:text-2xl leading-snug ${
            cancelled ? "line-through text-[var(--ink-tertiary)]" : "text-[var(--ink-primary)]"
          }`}
        >
          {activity.title}
        </h4>
        {activity.description && (
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed line-clamp-3">
            {activity.description}
          </p>
        )}
        {activity.place && (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
            <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: cat.color }} />
            <span className="font-medium text-[var(--ink-primary)]">{activity.place.name}</span>
            {activity.place.address && (
              <span className="truncate hidden sm:inline text-[var(--ink-tertiary)]">
                · {activity.place.address}
              </span>
            )}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {activity.durationMinutes ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-3 py-1 text-[var(--ink-secondary)]">
              <Clock className="w-3 h-3" />
              {activity.durationMinutes >= 60
                ? `${Math.floor(activity.durationMinutes / 60)}h${
                    activity.durationMinutes % 60 ? ` ${activity.durationMinutes % 60}m` : ""
                  }`
                : `${activity.durationMinutes}m`}
            </span>
          ) : null}
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 font-medium ${
              cost
                ? "bg-[var(--primary-faint)] text-[var(--primary)]"
                : "bg-[var(--surface-muted)] text-[var(--ink-tertiary)]"
            }`}
          >
            {cost ? formatCurrencyAmount(cost, activity.currency) : "Free / included"}
          </span>
        </div>
      </div>
    </div>
  );
}
