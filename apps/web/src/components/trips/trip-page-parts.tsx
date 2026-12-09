"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  GitBranch,
  LifeBuoy,
  Lightbulb,
  Map,
  MapPin,
  Search,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Scenic, variantFor } from "@/components/ui/scenic";
import { Reveal } from "@/components/ui/reveal";
import { CountUp, Parallax, Words } from "@/components/dashboard/dashboard-parts";
import { imageForDestination } from "@/lib/content";
import { formatCurrencyAmount } from "@/lib/utils";
import type { ItineraryDay, Trip } from "@/types/api";

const DAY = 86_400_000;
const STATUS: Record<string, string> = {
  ACTIVE: "Ongoing",
  PLANNED: "Planned",
  DRAFT: "Draft",
  COMPLETED: "Completed",
};
const dayCost = (d: ItineraryDay) =>
  (d.activities ?? []).reduce((s, a) => s + (Number(a.estimatedCost) || 0), 0);
const totalCost = (days: ItineraryDay[]) => days.reduce((s, d) => s + dayCost(d), 0);
const stops = (days: ItineraryDay[]) =>
  days.reduce((s, d) => s + (d.activities?.length ?? 0), 0);

function fmtDate(d: string, o: Intl.DateTimeFormatOptions) {
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", o);
}

function whenText(trip: Trip) {
  const now = Date.now();
  const s = new Date(trip.startDate).getTime();
  const e = new Date(trip.endDate).getTime() + DAY;
  if (Number.isNaN(s) || Number.isNaN(e)) return STATUS[trip.status] ?? trip.status;
  if (now < s) {
    const n = Math.ceil((s - now) / DAY);
    return `Starts in ${n} ${n === 1 ? "day" : "days"}`;
  }
  return now <= e ? "Happening now" : "Trip completed";
}

export function TripHero({
  trip,
  tripId,
  version,
  showMap,
  onToggleMap,
  onOpenPlaces,
}: {
  trip: Trip;
  tripId: string;
  version: string;
  showMap: boolean;
  onToggleMap: () => void;
  onOpenPlaces: () => void;
}) {
  const startMs = new Date(trip.startDate).getTime();
  const endMs = new Date(trip.endDate).getTime();
  const nights =
    Number.isNaN(startMs) || Number.isNaN(endMs)
      ? 1
      : Math.max(1, Math.round((endMs - startMs) / DAY));
  const glass =
    "glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm hover:bg-white/20 transition-all active:scale-95";

  return (
    <section className="animate-fade-up relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain min-h-[26rem]">
      <Parallax speed={0.15}>
        <Photo
          src={imageForDestination(trip.destination)}
          variant={variantFor(trip.destination)}
          seed={trip.destination.length}
          kenburns
        />
      </Parallax>
      <div className="absolute inset-0 bg-gradient-to-t from-[#12261D] via-[#12261D]/45 to-[#12261D]/30" />
      <div className="relative z-10 p-6 sm:p-10 min-h-[26rem] flex flex-col justify-between gap-12">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/dashboard"
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            My trips
          </Link>
          <div className="flex gap-2">
            <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--gold)] animate-pulse" />
              {STATUS[trip.status] ?? trip.status}
            </span>
            <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-[var(--gold)]" />
              Plan {version}
            </span>
          </div>
        </div>
        <div>
          <p className="animate-fade-up delay-1 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">
            <MapPin className="w-3.5 h-3.5" />
            {trip.destination}
            {trip.origin ? ` · from ${trip.origin}` : ""}
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl leading-[1.05] max-w-3xl">
            <Words text={trip.title} start={150} />
          </h1>
          <div className="animate-fade-up delay-3 mt-5 flex flex-wrap gap-2 text-sm">
            <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--gold)]" />
              {fmtDate(trip.startDate, { day: "numeric", month: "short" })} –{" "}
              {fmtDate(trip.endDate, { day: "numeric", month: "short", year: "numeric" })} · {nights}{" "}
              {nights === 1 ? "night" : "nights"}
            </span>
            <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--gold)]" />
              {trip.travelerCount} {trip.travelerCount === 1 ? "traveller" : "travellers"}
            </span>
            <span className="rounded-full px-4 py-2 bg-[var(--gold)] text-[#12261D] font-medium">
              {whenText(trip)}
            </span>
          </div>
          <div className="animate-fade-up delay-4 mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onToggleMap}
              className={`${glass} ${showMap ? "!border-[var(--gold)] text-[var(--gold)]" : ""}`}
            >
              <Map className="w-4 h-4" />
              {showMap ? "Hide map" : "Show map"}
            </button>
            <button type="button" onClick={onOpenPlaces} className={glass}>
              <Search className="w-4 h-4" />
              Add a place
            </button>
            <Link href={`/trips/${tripId}/settings`} className={glass}>
              <Settings className="w-4 h-4" />
              Settings
            </Link>
            <Link
              href={`/trips/${tripId}/disruptions`}
              className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-5 py-2.5 text-sm font-medium text-white transition-all active:scale-95"
            >
              <LifeBuoy className="w-4 h-4" />
              Trip Rescue
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsRow({ trip, days }: { trip: Trip; days: ItineraryDay[] }) {
  const cost = totalCost(days);
  const budget = Number(trip.budget) || 0;
  const items = [
    { l: "Days planned", v: <CountUp to={days.length} /> },
    { l: "Places to visit", v: <CountUp to={stops(days)} /> },
    {
      l: "Estimated cost",
      v: (
        <span className="text-3xl sm:text-4xl">
          {cost ? formatCurrencyAmount(cost, trip.currency) : "—"}
        </span>
      ),
      s: budget ? `of ${formatCurrencyAmount(budget, trip.currency)} budget` : undefined,
    },
    { l: "Travellers", v: <CountUp to={trip.travelerCount} /> },
  ];
  return (
    <div className="relative z-20 -mt-14 mx-3 sm:mx-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((s, i) => (
        <Reveal key={s.l} delay={i * 80}>
          <div className="rounded-2xl bg-[var(--surface-card)]/95 backdrop-blur border border-[var(--border-default)] shadow-xl p-4 sm:p-5 text-center hover:-translate-y-1 transition-transform">
            <p className="font-serif text-4xl sm:text-5xl text-[var(--primary)] leading-tight">
              {s.v}
            </p>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--ink-tertiary)] mt-1">
              {s.l}
            </p>
            {s.s && <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">{s.s}</p>}
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function DayHeader({
  day,
  index,
  total,
  onPrev,
  onNext,
  currency,
}: {
  day: ItineraryDay;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  currency: string;
}) {
  const acts = day.activities ?? [];
  const cost = dayCost(day);
  const first = acts.map((a) => a.startTime).filter(Boolean).sort()[0];
  const last = acts.map((a) => a.endTime).filter(Boolean).sort().slice(-1)[0];
  const formatTime = (s?: string | null) => {
    if (!s) return "";
    const parsed = new Date(s);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };
  const firstTime = formatTime(first);
  const lastTime = formatTime(last);
  const chip =
    "inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border-default)] px-3 py-1.5 text-xs text-[var(--ink-secondary)]";
  const nav =
    "w-11 h-11 rounded-full border border-[var(--border-strong)] grid place-items-center hover:bg-[var(--night)] hover:text-[var(--cream)] hover:scale-110 disabled:opacity-30 disabled:pointer-events-none transition-all";

  return (
    <div
      key={day.id}
      className="animate-fade-up p-6 sm:p-8 border-b border-[var(--border-default)] bg-gradient-to-r from-[var(--surface-muted)]/70 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-5"
    >
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">
          Day {day.dayNumber} of {total}
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl mt-1 text-[var(--ink-primary)]">
          {day.title || `Day ${day.dayNumber}`}
        </h2>
        {day.description && (
          <p className="text-[var(--ink-secondary)] mt-1.5 max-w-xl">{day.description}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className={chip}>
            <MapPin className="w-3.5 h-3.5" />
            {acts.length} {acts.length === 1 ? "stop" : "stops"}
          </span>
          {firstTime && lastTime && (
            <span className={chip}>
              <Clock className="w-3.5 h-3.5" />
              {firstTime} – {lastTime}
            </span>
          )}
          {cost > 0 && (
            <span className={chip}>
              <Wallet className="w-3.5 h-3.5" />
              {formatCurrencyAmount(cost, currency)}
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          aria-label="Previous day"
          onClick={onPrev}
          disabled={index === 0}
          className={nav}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Next day"
          onClick={onNext}
          disabled={index >= total - 1}
          className={nav}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export function TripSidebar({
  trip,
  tripId,
  days,
}: {
  trip: Trip;
  tripId: string;
  days: ItineraryDay[];
}) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 150);
    return () => clearTimeout(t);
  }, []);
  const max = Math.max(1, ...days.map((d) => d.activities?.length ?? 0));
  const cost = totalCost(days);
  const budget = Number(trip.budget) || 0;
  const pct = budget ? Math.min(100, Math.round((cost / budget) * 100)) : 0;

  return (
    <aside className="lg:sticky lg:top-28 space-y-5">
      <Reveal>
        <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-lg p-6">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">
            Trip at a glance
          </p>
          {budget > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-[var(--ink-secondary)] mb-1.5">
                <span>Budget used</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-[1400ms] ease-out ${
                    pct > 90 ? "bg-[var(--accent)]" : "bg-[var(--primary)]"
                  }`}
                  style={{ width: on ? `${pct}%` : "0%" }}
                />
              </div>
            </div>
          )}
          <ul className="mt-5 space-y-2.5">
            {days.map((d) => (
              <li key={d.id} className="flex items-center gap-3 text-xs text-[var(--ink-secondary)]">
                <span className="w-12 shrink-0 font-medium text-[var(--ink-primary)]">
                  Day {d.dayNumber}
                </span>
                <span className="flex-1 h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--gold)] transition-all duration-[1400ms] ease-out"
                    style={{ width: on ? `${((d.activities?.length ?? 0) / max) * 100}%` : "0%" }}
                  />
                </span>
                <span className="w-6 text-right">{d.activities?.length ?? 0}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
      <Reveal delay={100}>
        <Link
          href={`/trips/${tripId}/disruptions`}
          className="group relative block overflow-hidden rounded-3xl bg-[#4A2118] text-[var(--cream)] p-6 shadow-lg hover:shadow-2xl transition-shadow"
        >
          <Scenic
            variant="desert"
            seed={9}
            className="opacity-35 transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="relative z-10">
            <LifeBuoy className="w-6 h-6 text-[var(--gold)] animate-[spin_14s_linear_infinite]" />
            <h3 className="font-serif text-2xl mt-3">Plans changed?</h3>
            <p className="text-sm text-[var(--cream)]/75 mt-1">
              Flight late or heavy rain? Get a fresh plan in a few taps.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--gold)] group-hover:gap-3 transition-all">
              Open Trip Rescue <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </Link>
      </Reveal>
      <Reveal delay={200}>
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] p-6 text-sm text-[var(--ink-secondary)] space-y-3">
          <p className="flex items-center gap-2 font-medium text-[var(--ink-primary)]">
            <Lightbulb className="w-4 h-4 text-[var(--gold)]" />
            Quick tips
          </p>
          <p>Use the ▲ ▼ buttons on a stop to change the order of your day.</p>
          <p>Tap “Add a place” to search and drop a new stop into the day you’re viewing.</p>
        </div>
      </Reveal>
    </aside>
  );
}

export function EmptyPlan({ onGenerate }: { onGenerate: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[var(--night)] text-[var(--cream)] text-center px-6 py-24 shadow-xl grain">
      <Scenic variant="dusk" seed={3} className="opacity-70" />
      <div className="absolute inset-0 bg-[#12261D]/45" />
      {[...Array(6)].map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute text-[var(--gold)] animate-float"
          style={{
            left: `${10 + i * 15}%`,
            top: `${15 + ((i * 37) % 55)}%`,
            animationDelay: `${i * 0.6}s`,
            opacity: 0.4,
          }}
        >
          ✦
        </span>
      ))}
      <div className="relative z-10 space-y-5">
        <span className="animate-float w-16 h-16 mx-auto rounded-full glass grid place-items-center">
          <Sparkles className="w-7 h-7 text-[var(--gold)]" />
        </span>
        <h3 className="font-serif text-4xl sm:text-5xl">Let’s build your days</h3>
        <p className="text-[var(--cream)]/80 max-w-md mx-auto">
          We’ll plan every day around your dates, pace and budget, with local food and timings
          included.
        </p>
        <button
          type="button"
          onClick={onGenerate}
          className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-8 py-4 font-medium text-white transition-all active:scale-95"
        >
          <Sparkles className="w-4 h-4" />
          Plan my days
        </button>
      </div>
    </div>
  );
}
