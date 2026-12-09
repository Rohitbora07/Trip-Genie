"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  LifeBuoy,
  Loader2,
  RefreshCw,
  RotateCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { CountUp } from "@/components/dashboard/dashboard-parts";
import { api, ApiError } from "@/lib/api";
import type { GenerationJob } from "@/types/api";

type Filter = "ALL" | "RUNNING" | "DONE" | "FAILED";

const kind = (t: string) =>
  /RECOVERY|DISRUPT/i.test(t)
    ? { label: "Rescue plans", Icon: LifeBuoy }
    : { label: "Trip itinerary", Icon: Sparkles };

const state = (s: string) =>
  s === "COMPLETED"
    ? "DONE"
    : s === "FAILED"
    ? "FAILED"
    : s === "PENDING" || s === "PROCESSING"
    ? "RUNNING"
    : "OTHER";

const LOOK = {
  DONE: {
    text: "Ready",
    dot: "bg-[var(--status-confirmed-text)]",
    pill: "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border-[var(--status-confirmed-border)]",
  },
  FAILED: {
    text: "Needs attention",
    dot: "bg-[var(--status-cancelled-text)]",
    pill: "bg-[var(--status-cancelled-bg)] text-[var(--status-cancelled-text)] border-[var(--status-cancelled-border)]",
  },
  RUNNING: {
    text: "Working on it",
    dot: "bg-[var(--gold)] animate-pulse",
    pill: "bg-[var(--status-shifted-bg)] text-[var(--status-shifted-text)] border-[var(--status-shifted-border)]",
  },
  OTHER: {
    text: "Stopped",
    dot: "bg-[var(--ink-tertiary)]",
    pill: "bg-[var(--surface-muted)] text-[var(--ink-secondary)] border-[var(--border-default)]",
  },
} as const;

function ago(s: string) {
  const ts = new Date(s).getTime();
  if (Number.isNaN(ts)) return "";
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} hr ago`;
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function dayLabel(s: string) {
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return "Earlier";
  const d = Math.floor(
    (new Date().setHours(0, 0, 0, 0) - new Date(parsed).setHours(0, 0, 0, 0)) / 86_400_000
  );
  if (d <= 0) return "Today";
  if (d === 1) return "Yesterday";
  return parsed.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function Fold({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`grid transition-all duration-500 ease-out ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

function JobCard({
  job,
  onRetry,
  onCancel,
}: {
  job: GenerationJob;
  onRetry: () => void;
  onCancel: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [errOpen, setErrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const st = state(job.status);
  const look = LOOK[st];
  const k = kind(job.jobType);
  const res = (job.result || {}) as Record<string, unknown>;
  const meta = (res.metadata || {}) as Record<string, unknown>;
  const err = job.errorDetails?.message || "";
  const secs =
    job.startedAt && job.completedAt
      ? Math.max(
          1,
          Math.round((new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime()) / 1000)
        )
      : null;

  const startedAt = new Date(job.createdAt);
  const rows: [string, string][] = [
    [
      "Started",
      Number.isNaN(startedAt.getTime()) ? "—" : startedAt.toLocaleString("en-IN"),
    ],
    ...(secs ? ([["Took", `${secs}s`]] as [string, string][]) : []),
    ["Attempts", `${job.retryCount + 1} of ${job.maxRetries + 1}`],
    ...(meta.model ? ([["Model", String(meta.model)]] as [string, string][]) : []),
    ["Reference", job.id.slice(0, 8)],
  ];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(err)?.catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative pl-10">
      <span
        className={`absolute left-0 top-6 w-6 h-6 rounded-full border-4 border-[var(--canvas)] ${look.dot}`}
      />
      <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] shadow-sm hover:shadow-lg transition-shadow">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="w-full flex items-center gap-4 p-5 text-left"
        >
          <span className="w-11 h-11 rounded-xl bg-[var(--primary-faint)] text-[var(--primary)] grid place-items-center shrink-0">
            {st === "RUNNING" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <k.Icon className="w-5 h-5" />
            )}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-[var(--ink-primary)]">
              {st === "DONE" && res.title ? String(res.title) : k.label}
            </p>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {k.label} · {ago(job.createdAt)}
            </p>
          </div>
          <span
            className={`hidden sm:inline-flex rounded-full border px-3 py-1 text-xs font-medium ${look.pill}`}
          >
            {look.text}
          </span>
          <ChevronDown
            className={`w-5 h-5 shrink-0 text-[var(--ink-tertiary)] transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
        <Fold open={open}>
          <div className="px-5 pb-5 space-y-4 border-t border-[var(--border-default)] pt-4">
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm">
              {rows.map(([a, b]) => (
                <div key={a}>
                  <dt className="text-[10px] uppercase tracking-widest text-[var(--ink-tertiary)]">
                    {a}
                  </dt>
                  <dd className="font-medium">{b}</dd>
                </div>
              ))}
            </dl>
            {st === "FAILED" && (
              <div className="rounded-xl bg-[var(--status-cancelled-bg)]/60 border border-[var(--status-cancelled-border)] p-4">
                <p className="text-sm font-medium text-[var(--status-cancelled-text)] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Something went wrong while building this.
                </p>
                {err && (
                  <>
                    <p
                      className={`mt-2 text-xs font-mono text-[var(--ink-secondary)] whitespace-pre-wrap break-words ${
                        errOpen ? "max-h-56 overflow-auto" : "line-clamp-2"
                      }`}
                    >
                      {err}
                    </p>
                    <div className="mt-2 flex gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setErrOpen((e) => !e)}
                        className="inline-flex items-center gap-1 font-medium text-[var(--primary)]"
                      >
                        {errOpen ? "Show less" : "Show full error"}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            errOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1 text-[var(--ink-secondary)]"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {job.tripId && (
                <Link
                  href={`/trips/${job.tripId}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm hover:bg-[var(--night)] hover:text-[var(--cream)] transition-colors"
                >
                  Open trip
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
              {st === "FAILED" && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] text-white px-4 py-2 text-sm font-medium hover:bg-[var(--accent-hover)] active:scale-95 transition-all"
                >
                  <RotateCw className="w-4 h-4" />
                  Try again
                </button>
              )}
              {st === "RUNNING" && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-cancelled-border)] text-[var(--status-cancelled-text)] px-4 py-2 text-sm hover:bg-[var(--status-cancelled-bg)]"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </Fold>
      </article>
    </div>
  );
}

export default function ActivityPage() {
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errOpen, setErrOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("ALL");

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      setJobs(await api.generationJobs.getAll());
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn’t load your activity.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const live = jobs.some((j) => state(j.status) === "RUNNING");
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => void load(true), 5000);
    return () => clearInterval(t);
  }, [live, load]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      await load(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : msg);
    }
  };

  const counts = useMemo(
    () => ({
      ALL: jobs.length,
      RUNNING: jobs.filter((j) => state(j.status) === "RUNNING").length,
      DONE: jobs.filter((j) => state(j.status) === "DONE").length,
      FAILED: jobs.filter((j) => state(j.status) === "FAILED").length,
    }),
    [jobs]
  );

  const shown = jobs
    .filter((j) => filter === "ALL" || state(j.status) === filter)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const groups = shown.reduce<Record<string, GenerationJob[]>>((acc, j) => {
    (acc[dayLabel(j.createdAt)] ||= []).push(j);
    return acc;
  }, {});

  return (
    <div className="space-y-10 pb-10">
      <PageHero
        eyebrow="Activity"
        title="What we’ve been up to."
        sub="Every itinerary and rescue plan we’ve prepared for you, newest first."
        image="/images/activity/banner.jpg"
        variant="lagoon"
        seed={6}
        aside={
          <button
            type="button"
            onClick={() => void load()}
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm hover:bg-white/20 active:scale-95 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${live ? "animate-spin" : ""}`} />
            {live ? "Updating live" : "Refresh"}
          </button>
        }
      />

      {error && (
        <div className="animate-fade-up rounded-2xl bg-[var(--status-disrupted-bg)] border border-[var(--status-disrupted-border)] text-[var(--status-disrupted-text)]">
          <button
            type="button"
            onClick={() => setErrOpen((o) => !o)}
            aria-expanded={errOpen}
            className="w-full flex items-center gap-3 px-5 py-4 text-sm text-left"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1 font-medium">Something went wrong</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${errOpen ? "rotate-180" : ""}`}
            />
          </button>
          <Fold open={errOpen}>
            <p className="px-5 pb-4 text-xs font-mono whitespace-pre-wrap break-words max-h-48 overflow-auto">
              {error}
            </p>
          </Fold>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          ["Ready", counts.DONE, "text-[var(--status-confirmed-text)]"],
          ["Working", counts.RUNNING, "text-[var(--status-shifted-text)]"],
          ["Need attention", counts.FAILED, "text-[var(--status-cancelled-text)]"],
        ].map(([l, n, c], i) => (
          <Reveal key={l as string} delay={i * 80}>
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md p-4 sm:p-6 text-center hover:-translate-y-1 transition-transform">
              <p className={`font-serif text-4xl sm:text-5xl ${c}`}>
                <CountUp to={n as number} />
              </p>
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--ink-tertiary)] mt-1">
                {l as string}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["ALL", "All"],
            ["RUNNING", "In progress"],
            ["DONE", "Ready"],
            ["FAILED", "Needs attention"],
          ] as [Filter, string][]
        ).map(([id, label]) => (
          <button
            type="button"
            key={id}
            onClick={() => setFilter(id)}
            className={`rounded-full px-4 py-2.5 text-sm border transition-all duration-300 ${
              filter === id
                ? "bg-[var(--primary)] text-[var(--cream)] border-[var(--primary)] shadow-md scale-105"
                : "bg-[var(--surface-card)] border-[var(--border-default)] text-[var(--ink-secondary)] hover:border-[var(--primary)]"
            }`}
          >
            {label} <span className="opacity-60">{counts[id]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] animate-pulse"
            />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <Reveal>
          <div className="rounded-3xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-card)]/70 p-12 text-center">
            <span className="animate-float w-16 h-16 mx-auto rounded-full bg-[var(--primary)] text-[var(--cream)] grid place-items-center">
              <Clock className="w-7 h-7" />
            </span>
            <h3 className="font-serif text-3xl mt-5">
              {jobs.length ? "Nothing in this view" : "No activity yet"}
            </h3>
            <p className="text-[var(--ink-secondary)] mt-2">
              {jobs.length
                ? "Try another filter."
                : "Plan a trip and you’ll see its progress here."}
            </p>
            {!jobs.length && (
              <Link
                href="/trips/new"
                className="btn-sheen mt-6 inline-flex rounded-full bg-[var(--accent)] text-white px-6 py-3 text-sm font-medium"
              >
                Plan a trip
              </Link>
            )}
          </div>
        </Reveal>
      ) : (
        <div className="space-y-10">
          {Object.entries(groups).map(([day, list]) => (
            <section key={day}>
              <h2 className="font-serif text-2xl mb-5">{day}</h2>
              <div className="relative space-y-4 before:absolute before:left-[11px] before:top-4 before:bottom-4 before:w-px before:bg-[var(--border-strong)]">
                {list.map((j) => (
                  <JobCard
                    key={j.id}
                    job={j}
                    onRetry={() =>
                      void act(() => api.generationJobs.retry(j.id), "We couldn’t retry that.")
                    }
                    onCancel={() =>
                      void act(() => api.generationJobs.cancel(j.id), "We couldn’t cancel that.")
                    }
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
