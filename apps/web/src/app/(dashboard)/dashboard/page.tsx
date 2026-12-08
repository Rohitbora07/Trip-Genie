"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { Compass, Plus, MapPin, CalendarDays, Users, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { Scenic } from "@/components/ui/scenic";
import { TripFilters, type FilterCategory } from "@/components/trips/trip-filters";
import { TripCardSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers/auth-provider";
import { api, ApiError } from "@/lib/api";
import {
  Countdown,
  Poster,
  Parallax,
  Words,
  FlightPath,
  BoardingPass,
  StatsStrip,
  DepartureBoard,
  Carousel,
  RescueBanner,
  EmptyPass,
} from "@/components/dashboard/dashboard-parts";
import { DASHBOARD_BANNER, DESTINATIONS, VIBES } from "@/lib/content";
import type { Trip } from "@/types/api";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function DashboardContent() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [pick, setPick] = useState("all");
  const [filter, setFilter] = useState<FilterCategory>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const loadTrips = async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const res = await api.trips.getAll();
      setTrips(Array.isArray(res) ? res : []);
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : "We couldn’t reach the server. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    loadTrips();
  }, []);

  const filtered = trips.filter((t) =>
    filter === "ALL"
      ? true
      : filter === "ACTIVE"
      ? t.status === "ACTIVE"
      : filter === "DRAFT"
      ? t.status === "DRAFT" || t.status === "PLANNED"
      : t.status === "COMPLETED"
  );

  const now = Date.now();
  const upcoming = trips
    .filter((t) => new Date(t.startDate).getTime() > now)
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  const next = upcoming[0];
  const rescueTrip = trips.find((x) => x.status === "ACTIVE") ?? next ?? trips[0];
  const firstName = user?.name?.split(" ")[0];
  const month = new Date().getMonth() + 1;
  const monthName = new Date().toLocaleString("en-IN", { month: "long" });
  const inSeason = DESTINATIONS.filter((d) => d.months.includes(month));
  const match = (d: (typeof DESTINATIONS)[number]) =>
    pick === "all" || (pick === "u20" ? d.fromPrice < 20000 : pick === "short" ? d.days <= 4 : d.vibe === pick);
  const carousel = [...inSeason, ...DESTINATIONS.filter((d) => !d.months.includes(month))].filter(match);

  return (
    <div className="space-y-14">
      {/* Cinematic hero */}
      <section className="animate-fade-up relative -mt-2 overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain min-h-[30rem]">
        <Parallax>
          <Photo src={DASHBOARD_BANNER} variant="dusk" seed={1} kenburns />
        </Parallax>
        <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/95 via-[#12261D]/60 to-[#12261D]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/80 to-transparent" />
        <div className="relative z-10 p-7 sm:p-12 pb-16 sm:pb-20 grid lg:grid-cols-[1fr_auto] gap-10 items-end min-h-[30rem]">
          <div className="self-center max-w-2xl">
            <p className="animate-fade-up delay-1 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">
              {greeting()}
              {firstName ? `, ${firstName}` : ""}
            </p>
            <h1 className="animate-fade-up delay-2 mt-3 font-serif text-5xl sm:text-7xl leading-[1.02] tracking-tight">
              <Words text={next ? "Your adventure" : "Incredible journeys"} />
              <br />
              <Words className="italic text-[var(--gold)]" start={350} text={next ? "is almost here." : "are waiting."} />
            </h1>
            <p className="animate-fade-up delay-3 mt-5 text-lg text-[var(--cream)]/80 max-w-lg">
              Tell us where you want to go. We’ll build the whole plan and rework it if anything changes.
            </p>
            <form action="/trips/new" className="animate-fade-up delay-4 mt-8 glass rounded-2xl p-2 grid sm:grid-cols-[1.5fr_1fr_.7fr_auto] gap-2 max-w-3xl">
              <label className="flex items-center gap-3 px-4 py-3">
                <MapPin className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <input name="destination" placeholder="Try Kerala, Ladakh, Varanasi, Milan…" className="bg-transparent outline-none w-full placeholder:text-[var(--cream)]/50" />
              </label>
              <label className="flex items-center gap-3 px-4 py-3">
                <CalendarDays className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <input name="start" type="date" className="bg-transparent outline-none w-full text-sm [color-scheme:dark]" />
              </label>
              <label className="flex items-center gap-3 px-4 py-3">
                <Users className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <input name="travelers" type="number" min={1} defaultValue={2} className="bg-transparent outline-none w-full" />
              </label>
              <button className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-3 font-medium text-white transition-all active:scale-[0.98]">
                Start planning <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {DESTINATIONS.slice(0, 6).map((d) => (
                <Link key={d.slug} href={`/trips/new?destination=${encodeURIComponent(d.name)}`} className="glass rounded-full px-4 py-1.5 text-sm hover:bg-white/20 transition-colors">
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
          {next && (
            <div className="animate-float">
              <Countdown trip={next} />
            </div>
          )}
        </div>
      </section>

      <StatsStrip trips={trips} />

      <FlightPath />

      <DepartureBoard trips={upcoming} fallback={inSeason.length ? inSeason : DESTINATIONS} />

      {/* Season picks */}
      <section>
        <Reveal className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Perfect for {monthName}</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Destinations at their best right now</h2>
          </div>
        </Reveal>
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            ["all", "All"],
            ["u20", "Under ₹20,000"],
            ["short", "Up to 4 days"],
            ["mountains", "Mountains"],
            ["beaches", "Beaches"],
            ["heritage", "Forts & palaces"],
            ["spiritual", "Spiritual"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPick(id)}
              className={`rounded-full px-4 py-2 text-sm border transition-all duration-300 ${
                pick === id
                  ? "bg-[var(--primary)] text-[var(--cream)] border-[var(--primary)] shadow-md scale-105"
                  : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-default)] hover:border-[var(--primary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <Carousel key={pick}>
          {carousel.map((d) => (
            <Poster key={d.slug} d={d} highlight={d.months.includes(month)} />
          ))}
        </Carousel>
      </section>

      {/* Vibes */}
      <section>
        <Reveal className="mb-6">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Find your kind of trip</p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1">What are you in the mood for?</h2>
        </Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {VIBES.map((v, i) => {
            const vibePick = DESTINATIONS.find((d) => d.vibe === v.id) ?? DESTINATIONS[0];
            return (
              <Reveal key={v.id} delay={i * 80}>
                <Link href={`/trips/new?destination=${encodeURIComponent(vibePick.name)}`} className="group relative block h-64 sm:h-80 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-shadow">
                  <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-110">
                    <Photo src={v.image} variant={v.variant} seed={v.seed} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/90 to-transparent" />
                  <div className="absolute bottom-0 p-5 text-[var(--cream)]">
                    <h3 className="font-serif text-xl sm:text-2xl">{v.label}</h3>
                    <p className="text-xs sm:text-sm text-[var(--cream)]/70 mt-1">{v.blurb}</p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Your trips */}
      <section className="space-y-10">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Your journeys</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">My trips</h2>
          </div>
        </Reveal>

        {apiError && (
          <div className="p-4 rounded-xl bg-[var(--status-cancelled-bg)] border border-[var(--status-cancelled-border)] flex items-center justify-between gap-4 text-sm text-[var(--status-cancelled-text)]">
            <span className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {apiError}
            </span>
            <Button variant="outline" size="sm" onClick={loadTrips} className="shrink-0">
              Try again
            </Button>
          </div>
        )}

        {rescueTrip && (
          <Reveal>
            <RescueBanner trip={rescueTrip} />
          </Reveal>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Your journeys</p>
            <p className="text-[var(--ink-secondary)] mt-1">
              Showing {filtered.length} of {trips.length} {trips.length === 1 ? "trip" : "trips"}
            </p>
          </div>
          <TripFilters currentFilter={filter} onFilterChange={setFilter} trips={trips} />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <TripCardSkeleton />
            <TripCardSkeleton />
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filtered.map((trip, i) => (
              <Reveal key={trip.id} delay={(i % 3) * 90}>
                <BoardingPass trip={trip} />
              </Reveal>
            ))}
          </div>
        ) : trips.length > 0 ? (
          <Reveal>
            <EmptyPass filter={filter} onReset={() => setFilter("ALL")} />
          </Reveal>
        ) : (
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[var(--night)] text-[var(--cream)] text-center px-6 py-20">
              <Scenic variant="coast" seed={4} className="opacity-60" />
              <div className="absolute inset-0 bg-[#12261D]/40" />
              <div className="relative z-10 space-y-4">
                <span className="animate-float w-14 h-14 mx-auto rounded-full glass grid place-items-center">
                  <Compass className="w-6 h-6 text-[var(--gold)]" />
                </span>
                <h3 className="font-serif text-3xl">Your first adventure starts here</h3>
                <p className="text-[var(--cream)]/75 max-w-md mx-auto">
                  Tell us where and when, and we’ll build a day-by-day plan for you.
                </p>
                <div className="grid sm:grid-cols-3 gap-3 max-w-2xl mx-auto pt-4 text-left">
                  {[
                    ["1", "Pick a place", "Search any city, region or trail."],
                    ["2", "Get your plan", "A day-by-day itinerary in about a minute."],
                    ["3", "Travel stress-free", "If plans change, we suggest fixes."],
                  ].map(([n, h, b], i) => (
                    <div key={n} style={{ animationDelay: `${0.2 + i * 0.15}s` }} className="animate-fade-up glass rounded-2xl p-4">
                      <p className="font-serif text-2xl text-[var(--gold)]">{n}</p>
                      <p className="font-medium mt-1">{h}</p>
                      <p className="text-xs text-[var(--cream)]/70 mt-1">{b}</p>
                    </div>
                  ))}
                </div>
                <Link href="/trips/new">
                  <Button variant="accent" size="lg" className="btn-sheen gap-2 mt-2">
                    <Plus className="w-4 h-4" />
                    Plan my first trip
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[var(--ink-tertiary)]">Loading your trips…</div>}>
      <DashboardContent />
    </Suspense>
  );
}
