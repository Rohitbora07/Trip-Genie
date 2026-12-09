"use client";

import React, { useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import type { ItineraryDay } from "@/types/api";

interface DaySelectorProps {
  days: ItineraryDay[];
  selectedDayId: string;
  onSelectDay: (dayId: string) => void;
  onAddDay?: () => void;
}

export function DaySelector({ days, selectedDayId, onSelectDay, onAddDay }: DaySelectorProps) {
  const active = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    active.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selectedDayId]);

  return (
    <div className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 py-5 px-4 sm:px-6 overflow-x-auto [scrollbar-width:none]">
      <div className="flex items-stretch gap-3 min-w-max">
        {days.map((day) => {
          const on = day.id === selectedDayId;
          const count = day.activities?.length || 0;
          const parsedDate = day.date ? new Date(day.date) : null;
          const date =
            parsedDate && !Number.isNaN(parsedDate.getTime())
              ? parsedDate.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })
              : "";
          return (
            <button
              key={day.id}
              ref={on ? active : undefined}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`group shrink-0 w-36 text-left rounded-2xl border px-4 py-3.5 transition-all duration-500 ${
                on
                  ? "bg-[var(--night)] text-[var(--cream)] border-[var(--gold)] shadow-xl -translate-y-1.5 scale-105"
                  : "bg-[var(--surface-card)] border-[var(--border-default)] hover:border-[var(--primary)] hover:-translate-y-1 hover:shadow-md"
              }`}
            >
              <p
                className={`text-[10px] uppercase tracking-[0.25em] ${
                  on ? "text-[var(--gold)]" : "text-[var(--ink-tertiary)]"
                }`}
              >
                Day
              </p>
              <p
                className={`font-serif text-4xl leading-none mt-0.5 ${
                  on ? "text-[var(--gold)]" : "text-[var(--primary)]"
                }`}
              >
                {String(day.dayNumber).padStart(2, "0")}
              </p>
              <p
                className={`text-xs mt-2 ${
                  on ? "text-[var(--cream)]/80" : "text-[var(--ink-secondary)]"
                }`}
              >
                {date || `${count} ${count === 1 ? "stop" : "stops"}`}
              </p>
              <p
                className={`text-[11px] truncate ${
                  on ? "text-[var(--cream)]/60" : "text-[var(--ink-tertiary)]"
                }`}
              >
                {date ? `${count} ${count === 1 ? "stop" : "stops"}` : day.title || ""}
              </p>
            </button>
          );
        })}
        {onAddDay && (
          <button
            type="button"
            onClick={onAddDay}
            className="group shrink-0 w-28 rounded-2xl border-2 border-dashed border-[var(--border-strong)] text-[var(--ink-secondary)] grid place-items-center gap-1 hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--surface-card)] transition-all"
          >
            <span className="grid place-items-center gap-1 text-xs font-medium">
              <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
              Add day
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
