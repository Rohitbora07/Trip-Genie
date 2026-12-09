"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Crown,
  Minus,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import type { ProposalStatus } from "@/types/api";

export interface RecoveryDiffItem {
  id: string;
  type: "ADDED" | "CANCELLED" | "SHIFTED";
  title: string;
  timeText: string;
  note: string;
}

export interface RecoveryOption {
  id: string;
  title: string;
  subtitle: string;
  status?: ProposalStatus;
  costDeltaText: string;
  isCostIncrease: boolean;
  scheduleMatchScore: number;
  diffs: RecoveryDiffItem[];
  pros: string[];
  cons: string[];
}

interface RecoveryOptionsViewProps {
  options: RecoveryOption[];
  onSelectOption: (option: RecoveryOption) => void;
  onRejectOption?: (option: RecoveryOption) => void;
}

const DIFF = {
  ADDED: {
    label: "New",
    Icon: Plus,
    dot: "bg-[var(--status-confirmed-text)]",
    text: "text-[var(--status-confirmed-text)]",
  },
  CANCELLED: {
    label: "Removed",
    Icon: Minus,
    dot: "bg-[var(--status-cancelled-text)]",
    text: "text-[var(--status-cancelled-text)]",
  },
  SHIFTED: {
    label: "Moved",
    Icon: Clock,
    dot: "bg-[var(--gold)]",
    text: "text-[var(--status-shifted-text)]",
  },
} as const;

function Ring({ score }: { score: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 250);
    return () => clearTimeout(t);
  }, []);
  const clamped = Math.max(0, Math.min(100, score));
  const C = 2 * Math.PI * 26;
  return (
    <div className="relative w-16 h-16 shrink-0">
      <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90">
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke="var(--surface-muted)"
          strokeWidth="6"
        />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={on ? C * (1 - clamped / 100) : C}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-serif text-lg text-[var(--ink-primary)]">
        {clamped}%
      </span>
    </div>
  );
}

export function RecoveryOptionsView({
  options,
  onSelectOption,
  onRejectOption,
}: RecoveryOptionsViewProps) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (options.length === 0) {
    return (
      <section className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Step 2</p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1">Your new plans will appear here</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 0.3}s` }}
              className="animate-pulse rounded-3xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-card)]/50 p-6 h-64 space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--surface-muted)]" />
              <div className="h-4 w-2/3 rounded bg-[var(--surface-muted)]" />
              <div className="h-3 w-full rounded bg-[var(--surface-muted)]" />
              <div className="h-3 w-5/6 rounded bg-[var(--surface-muted)]" />
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--ink-secondary)] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--gold)]" />
          Tell us what happened above and we’ll fill these in with a few ways to fix your trip.
        </p>
      </section>
    );
  }

  const activeOptions = options.filter((o) => o.status !== "REJECTED");
  const best = activeOptions.length
    ? activeOptions.reduce((a, b) => (b.scheduleMatchScore > a.scheduleMatchScore ? b : a)).id
    : "";

  return (
    <section className="space-y-6">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Step 2</p>
        <h2 className="font-serif text-3xl sm:text-4xl mt-1">
          {options.length} {options.length === 1 ? "way" : "ways"} to fix your trip
        </h2>
        <p className="text-[var(--ink-secondary)] mt-2">
          Compare them side by side. Your current plan stays exactly as it is until you approve one.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {options.map((o, idx) => {
          const applied = o.status === "APPLIED" || o.status === "APPROVED";
          const rejected = o.status === "REJECTED";
          const shown = open[o.id] ? o.diffs : o.diffs.slice(0, 3);
          return (
            <Reveal key={o.id} delay={idx * 120}>
              <article
                className={`group relative rounded-3xl border bg-[var(--surface-card)] p-6 sm:p-7 space-y-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${
                  applied
                    ? "border-[var(--status-confirmed-border)] ring-2 ring-[var(--status-confirmed-text)]/30"
                    : o.id === best && !rejected
                    ? "border-[var(--gold)] shadow-xl"
                    : "border-[var(--border-default)] shadow-md"
                } ${rejected ? "opacity-55" : ""}`}
              >
                {(applied || (o.id === best && !rejected)) && (
                  <span
                    className={`absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-medium shadow ${
                      applied
                        ? "bg-[var(--status-confirmed-text)] text-white"
                        : "bg-[var(--gold)] text-[#12261D]"
                    }`}
                  >
                    {applied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Your active plan
                      </>
                    ) : (
                      <>
                        <Crown className="w-3.5 h-3.5" />
                        Best match
                      </>
                    )}
                  </span>
                )}
                <div className="flex items-start gap-4">
                  <Ring score={o.scheduleMatchScore} />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--ink-tertiary)]">
                      Option {String.fromCharCode(65 + idx)}
                    </p>
                    <h3 className="font-serif text-2xl leading-tight text-[var(--ink-primary)]">
                      {o.title}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed -mt-2">
                  {o.subtitle}
                </p>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium border ${
                      o.isCostIncrease
                        ? "bg-[var(--status-shifted-bg)] text-[var(--status-shifted-text)] border-[var(--status-shifted-border)]"
                        : "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border-[var(--status-confirmed-border)]"
                    }`}
                  >
                    {o.isCostIncrease ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    {o.costDeltaText}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-[var(--ink-secondary)]">
                    {o.diffs.length} {o.diffs.length === 1 ? "change" : "changes"}
                  </span>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--ink-tertiary)] mb-3">
                    What changes
                  </p>
                  {o.diffs.length === 0 ? (
                    <p className="text-sm text-[var(--ink-tertiary)] italic">
                      Your day stays the same, with small timing buffers.
                    </p>
                  ) : (
                    <ul className="relative space-y-4 pl-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border-default)]">
                      {shown.map((d) => {
                        const m = DIFF[d.type];
                        return (
                          <li key={d.id} className="relative animate-fade-up">
                            <span
                              className={`absolute -left-6 top-1 w-4 h-4 rounded-full grid place-items-center text-white ${m.dot}`}
                            >
                              <m.Icon className="w-2.5 h-2.5" />
                            </span>
                            <p className={`text-[11px] uppercase tracking-widest font-medium ${m.text}`}>
                              {m.label}
                              {d.timeText ? ` · ${d.timeText}` : ""}
                            </p>
                            <p
                              className={`font-medium text-[var(--ink-primary)] ${
                                d.type === "CANCELLED" ? "line-through opacity-70" : ""
                              }`}
                            >
                              {d.title}
                            </p>
                            {d.note && (
                              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{d.note}</p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {o.diffs.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setOpen((s) => ({ ...s, [o.id]: !s[o.id] }))}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:text-[var(--accent)]"
                    >
                      {open[o.id] ? "Show fewer" : `Show ${o.diffs.length - 3} more`}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${open[o.id] ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>

                {o.pros.length > 0 && (
                  <div className="rounded-2xl bg-[var(--surface-muted)]/70 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--ink-tertiary)] mb-2">
                      Why this works
                    </p>
                    <ul className="space-y-1.5 text-sm text-[var(--ink-secondary)]">
                      {o.pros.map((p, i) => (
                        <li key={i} className="flex gap-2">
                          <Check className="w-4 h-4 mt-0.5 shrink-0 text-[var(--primary)]" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={applied || rejected}
                    onClick={() => onSelectOption(o)}
                    className="btn-sheen flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--primary)] hover:bg-[var(--night-2)] text-[var(--cream)] px-5 py-3.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    <Check className="w-4 h-4" />
                    {applied ? "Plan applied" : rejected ? "Declined" : "Choose this plan"}
                  </button>
                  {onRejectOption && !applied && !rejected && (
                    <button
                      type="button"
                      title="Not for me"
                      onClick={() => onRejectOption(o)}
                      className="w-12 h-12 rounded-full border border-[var(--border-strong)] grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--status-cancelled-text)] hover:border-[var(--status-cancelled-text)] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
