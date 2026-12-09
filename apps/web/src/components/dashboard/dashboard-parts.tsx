"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CloudRain,
  LifeBuoy,
  Luggage,
  Plane,
  ShieldCheck,
  Sun,
  Users,
} from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { IMAGES, imageForDestination, rupees, type Destination } from "@/lib/content";
import type { Trip } from "@/types/api";

/** Live ticking countdown to the next trip. */
export function Countdown({ trip }: { trip: Trip }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, new Date(trip.startDate).getTime() - now);
  const parts = [
    { v: Math.floor(ms / 86_400_000), l: "days" },
    { v: Math.floor(ms / 3_600_000) % 24, l: "hrs" },
    { v: Math.floor(ms / 60_000) % 60, l: "min" },
    { v: Math.floor(ms / 1000) % 60, l: "sec" },
  ];
  return (
    <Link href={`/trips/${trip.id}`} className="group glass block rounded-3xl p-6 w-full max-w-sm hover:bg-white/15 transition-colors">
      <p className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] flex items-center gap-2">
        <CalendarDays className="w-3.5 h-3.5" />
        Your next trip
      </p>
      <h3 className="font-serif text-2xl mt-2 flex items-center justify-between gap-2">
        <span className="truncate">{trip.destination}</span>
        <ArrowUpRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
      </h3>
      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {parts.map((p) => (
          <div key={p.l} className="rounded-xl bg-black/25 py-3">
            <p className="font-serif text-2xl tabular-nums">{String(p.v).padStart(2, "0")}</p>
            <p className="text-[10px] uppercase tracking-widest text-[var(--cream)]/60">{p.l}</p>
          </div>
        ))}
      </div>
    </Link>
  );
}

/** Tall poster card for the destination carousel. */
export function Poster({ d, highlight }: { d: Destination; highlight?: boolean }) {
  return (
    <Tilt className="shrink-0 snap-start">
      <Link
        href={`/trips/new?destination=${encodeURIComponent(d.name)}`}
        className="group relative block w-64 sm:w-72 h-[26rem] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-500"
      >
        <div className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-110">
          <Photo src={d.image ?? IMAGES.destination(d.slug)} variant={d.variant} seed={d.seed} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#12261D] via-[#12261D]/25 to-transparent" />
        {highlight && (
          <span className="absolute top-4 left-4 rounded-full bg-[var(--gold)] text-[#12261D] text-[11px] font-semibold px-3 py-1 flex items-center gap-1">
            <Sun className="w-3 h-3" />
            In season now
          </span>
        )}
        <div className="absolute bottom-0 p-5 text-[var(--cream)]">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--gold)]">{d.region}</p>
          <h3 className="font-serif text-2xl mt-1">{d.name}</h3>
          <p className="text-sm text-[var(--cream)]/75 mt-1 max-h-0 opacity-0 group-hover:max-h-20 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
            {d.tagline}
          </p>
          <div className="mt-3 flex justify-between text-xs text-[var(--cream)]/80">
            <span>Best: {d.best}</span>
            <span>
              from <b>{rupees(d.fromPrice)}</b>
            </span>
          </div>
        </div>
      </Link>
    </Tilt>
  );
}

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px)`;
  };
  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
      className={`transition-transform duration-300 ease-out ${className}`}
    >
      {children}
    </div>
  );
}

export function Parallax({ children, speed = 0.2 }: { children: ReactNode; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const apply = () => {
      if (!ref.current) return;
      ref.current.style.transform = reduced
        ? "none"
        : `translateY(${window.scrollY * speed}px) scale(1.15)`;
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    apply();
    if (reduced) return;
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [speed]);
  return <div ref={ref} className="absolute inset-0 will-change-transform">{children}</div>;
}

export function Words({ text, className = "", start = 0 }: { text: string; className?: string; start?: number }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-1">
          <span className="inline-block animate-word" style={{ animationDelay: `${start + i * 110}ms` }}>
            {w}&nbsp;
          </span>
        </span>
      ))}
    </span>
  );
}

/** Dotted flight route with a plane that keeps flying along it. */
export function FlightPath() {
  const d = "M20,90 C180,10 320,110 500,55 S820,5 980,70";
  return (
    <svg viewBox="0 0 1000 120" className="w-full h-20 sm:h-24 text-[var(--accent)]/60 -my-6" aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flight-line" />
      <path d="M14,0 L-8,-8 L-4,0 L-8,8 Z" fill="var(--primary)">
        <animateMotion dur="12s" repeatCount="indefinite" rotate="auto" path={d} />
      </path>
    </svg>
  );
}

const STATUS: Record<string, string> = { ACTIVE: "Ongoing", PLANNED: "Planned", DRAFT: "Draft", COMPLETED: "Completed" };
const DAY = 86_400_000;
const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Boarding-pass style trip card. */
export function BoardingPass({ trip }: { trip: Trip }) {
  const code = trip.destination.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase() || "TRP";
  const days = Math.max(1, Math.round((+new Date(trip.endDate) - +new Date(trip.startDate)) / DAY) + 1);
  const live = trip.status === "ACTIVE";
  const label = (s: string) => <p className="text-[10px] uppercase tracking-widest text-[var(--ink-tertiary)]">{s}</p>;
  return (
    <Link
      href={`/trips/${trip.id}`}
      className="group relative flex flex-col sm:flex-row rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 overflow-hidden"
    >
      <div className="relative sm:w-44 h-36 sm:h-auto shrink-0 overflow-hidden bg-[var(--night)]">
        <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-110">
          <Photo src={imageForDestination(trip.destination)} variant="dusk" seed={trip.destination.length} />
        </div>
      </div>
      <div className="flex-1 p-6 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--ink-tertiary)]">Boarding pass</p>
            <h3 className="font-serif text-2xl mt-1 truncate text-[var(--ink-primary)]">{trip.title}</h3>
            <p className="text-sm text-[var(--ink-secondary)] truncate">{trip.destination}</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium border ${
              live
                ? "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border-[var(--status-confirmed-border)]"
                : "bg-[var(--surface-muted)] text-[var(--ink-secondary)] border-[var(--border-default)]"
            }`}
          >
            {STATUS[trip.status] ?? trip.status}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div>
            {label("Dates")}
            <p className="font-medium">
              {fmt(trip.startDate)} – {fmt(trip.endDate)}
            </p>
          </div>
          <div>
            {label("Length")}
            <p className="font-medium">{days} days</p>
          </div>
          <div>
            {label("Travellers")}
            <p className="font-medium flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {trip.travelerCount}
            </p>
          </div>
        </div>
      </div>
      <div className="relative sm:w-36 px-6 py-5 sm:py-0 border-t sm:border-t-0 sm:border-l border-dashed border-[var(--border-strong)] flex sm:flex-col items-center justify-between sm:justify-center gap-3 text-[var(--ink-primary)]">
        <span className="hidden sm:block absolute -top-3 -left-3 w-6 h-6 rounded-full bg-[var(--canvas)]" />
        <span className="hidden sm:block absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-[var(--canvas)]" />
        <p className="font-serif text-4xl tracking-[0.15em]">{code}</p>
        <div className="barcode h-10 w-24 opacity-70" />
        <ArrowUpRight className="w-5 h-5 text-[var(--accent)] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
      </div>
    </Link>
  );
}

export function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1300);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v}</span>;
}

/** Floating glass stats that overlap the bottom of the hero. */
export function StatsStrip({ trips }: { trips: Trip[] }) {
  if (!trips.length) return null;
  const days = trips.reduce(
    (s, t) => s + Math.max(1, Math.round((+new Date(t.endDate) - +new Date(t.startDate)) / 86_400_000) + 1),
    0
  );
  const places = new Set(trips.map((t) => t.destination.split(",")[0].trim().toLowerCase())).size;
  const items = [
    { n: trips.length, l: "Trips planned" },
    { n: days, l: "Days of travel" },
    { n: places, l: "Places on your map" },
  ];
  return (
    <div className="relative z-20 -mt-14 mx-4 sm:mx-12 grid grid-cols-3 gap-2 sm:gap-4">
      {items.map((s) => (
        <div key={s.l} className="rounded-2xl bg-[var(--surface-card)]/95 backdrop-blur border border-[var(--border-default)] shadow-xl p-3 sm:p-5 text-center hover:-translate-y-1 transition-transform">
          <p className="font-serif text-3xl sm:text-5xl text-[var(--primary)]">
            <CountUp to={s.n} />
          </p>
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--ink-tertiary)] mt-1">{s.l}</p>
        </div>
      ))}
    </div>
  );
}

/** Airport split-flap board. Shows your upcoming trips, or places in season when there are none. */
function Flap({ text, width, delay = 0 }: { text: string; width: number; delay?: number }) {
  return (
    <span className="inline-flex gap-[2px] sm:gap-[3px] [perspective:600px]">
      {text
        .toUpperCase()
        .slice(0, width)
        .padEnd(width, " ")
        .split("")
        .map((c, i) => (
          <span
            key={i}
            style={{ animationDelay: `${delay + i * 40}ms` }}
            className="animate-flap relative inline-grid place-items-center w-[1.05em] sm:w-[1.2em] h-[1.55em] rounded-[3px] bg-gradient-to-b from-[#10241B] to-[#0A1812] border border-white/5 text-[var(--gold)] font-mono text-[11px] sm:text-base after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-black/60"
          >
            {c === " " ? "\u00A0" : c}
          </span>
        ))}
    </span>
  );
}

const shortName = (n: string) => (n.length <= 12 ? n : n.split(" ")[0]);

export function DepartureBoard({ trips, fallback }: { trips: Trip[]; fallback: Destination[] }) {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }));
    tick();
    const t = setInterval(tick, 20_000);
    return () => clearInterval(t);
  }, []);
  const rows = (
    trips.length
      ? trips.slice(0, 5).map((t) => ({
          href: `/trips/${t.id}`,
          to: t.destination.split(",")[0],
          when: new Date(t.startDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          status: t.status === "ACTIVE" ? "NOW" : "ON TIME",
        }))
      : fallback.slice(0, 5).map((d, i) => ({
          href: `/trips/new?destination=${encodeURIComponent(d.name)}`,
          to: d.name,
          when: d.best.split(" ")[0],
          status: i < 2 ? "BOARDING" : "OPEN",
        }))
  ).map((r, i) => ({
    ...r,
    to: shortName(r.to),
    gate: `${"ABCDE"[i]}${10 + ((r.to.length * 7) % 20)}`,
  }));
  const head = "text-[10px] uppercase tracking-[0.3em] text-[var(--cream)]/45";
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] p-6 sm:p-10 shadow-2xl grain">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)] flex items-center gap-2">
            <Plane className="w-3.5 h-3.5" />
            {trips.length ? "Your departures" : "Now boarding"}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-2">{trips.length ? "Next up" : "Best places to go this season"}</h2>
        </div>
        <p className="font-mono text-2xl sm:text-4xl text-[var(--gold)] tabular-nums leading-none shrink-0">
          {clock || "--:--"}
          <span className="text-xs ml-2 text-[var(--cream)]/50">IST</span>
        </p>
      </div>
      <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto_auto] gap-x-6 sm:gap-x-10 mt-5">
        <div className="col-span-full grid grid-cols-subgrid px-3 pb-2">
          <span className={head}>Destination</span>
          <span className={`${head} hidden sm:block`}>When</span>
          <span className={`${head} hidden sm:block`}>Gate</span>
          <span className={`${head} text-right sm:text-left`}>Status</span>
        </div>
        {rows.map((r, i) => (
          <Link
            key={r.href + i}
            href={r.href}
            className="group col-span-full grid grid-cols-subgrid items-center py-3 px-3 rounded-xl border-t border-white/5 hover:bg-white/[0.06] transition-colors"
          >
            <Flap text={r.to} width={12} delay={i * 150} />
            <span className="hidden sm:block">
              <Flap text={r.when} width={6} delay={i * 150 + 250} />
            </span>
            <span className="hidden sm:block">
              <Flap text={r.gate} width={3} delay={i * 150 + 400} />
            </span>
            <span className="flex items-center justify-end sm:justify-start gap-3">
              <Flap text={r.status} width={8} delay={i * 150 + 550} />
              <ArrowUpRight className="w-4 h-4 text-[var(--gold)] -ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-5 text-xs text-[var(--cream)]/45">
        Tap a row to {trips.length ? "open that trip" : "start planning it"}.
      </p>
    </section>
  );
}

export function EmptyPass({ filter, onReset }: { filter: string; onReset: () => void }) {
  const copy: Record<string, [string, string]> = {
    ACTIVE: ["No trips underway", "When you’re travelling, your live trip shows up here."],
    DRAFT: ["No drafts waiting", "Start planning and we’ll keep it here until you’re ready."],
    COMPLETED: ["No finished journeys yet", "Once you’ve been somewhere, it lands here as a keepsake."],
  };
  const [h, p] = copy[filter] ?? ["Nothing here yet", "Plan a trip and it appears here."];
  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-card)]/70 p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8 md:gap-12">
      <span aria-hidden className="absolute -right-6 -top-10 font-serif text-[12rem] leading-none text-[var(--ink-primary)]/[0.04] select-none">
        ???
      </span>
      <span className="animate-float relative shrink-0 w-24 h-24 rounded-full bg-[var(--primary)] text-[var(--cream)] grid place-items-center shadow-xl">
        <Luggage className="w-10 h-10" />
        <span className="absolute -inset-2 rounded-full border border-dashed border-[var(--primary)]/40 animate-[spin_20s_linear_infinite]" />
      </span>
      <div className="text-center md:text-left flex-1">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Boarding pass: blank</p>
        <h3 className="font-serif text-3xl sm:text-4xl mt-2">{h}</h3>
        <p className="text-[var(--ink-secondary)] mt-2 max-w-md">{p}</p>
        <div className="mt-6 flex flex-wrap gap-3 justify-center md:justify-start">
          <Link
            href="/trips/new"
            className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white px-6 py-3 text-sm font-medium transition-all active:scale-95"
          >
            <Plane className="w-4 h-4" />
            Plan a trip
          </Link>
          {filter !== "ALL" && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-full border border-[var(--border-strong)] px-6 py-3 text-sm font-medium hover:bg-[var(--surface-muted)] transition-colors"
            >
              Show all journeys
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Carousel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * 640, behavior: "smooth" });
  const btn =
    "hidden sm:grid absolute top-1/2 -translate-y-1/2 z-10 w-12 h-12 place-items-center rounded-full bg-[#12261D]/90 text-[var(--cream)] shadow-xl hover:bg-[var(--accent)] hover:scale-110 transition-all";
  return (
    <div className="relative animate-fade-up">
      <button type="button" onClick={() => go(-1)} aria-label="Scroll left" className={`${btn} -left-5`}>
        ‹
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Scroll right" className={`${btn} -right-5`}>
        ›
      </button>
      <div ref={ref} className="flex gap-5 overflow-x-auto snap-x pb-6 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none]">
        {children}
      </div>
    </div>
  );
}

/** Feature banner that explains Trip Rescue at a glance. */
export function RescueBanner({ trip }: { trip: Trip }) {
  return (
    <Link
      href={`/trips/${trip.id}/disruptions`}
      className="group relative block overflow-hidden rounded-[2rem] bg-[#4A2118] text-[var(--cream)] shadow-2xl hover:shadow-[0_30px_80px_-25px_rgba(120,50,30,.7)] transition-shadow duration-500 grain"
    >
      <Photo src="/images/rescue/banner.jpg" variant="desert" seed={9} kenburns />
      <div className="absolute inset-0 bg-gradient-to-r from-[#3A1812]/95 via-[#4A2118]/80 to-[#4A2118]/35" />
      <div className="relative z-10 grid lg:grid-cols-[1.25fr_1fr] gap-8 items-center p-7 sm:p-12">
        <div>
          <p className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">
            <span className="relative grid place-items-center w-9 h-9 rounded-full glass">
              <span className="absolute inset-0 rounded-full border border-[var(--gold)]/60 animate-ping" />
              <LifeBuoy className="w-4 h-4 animate-[spin_12s_linear_infinite]" />
            </span>
            Trip Rescue
          </p>
          <h2 className="mt-4 font-serif text-4xl sm:text-5xl leading-[1.05]">
            Plans changed
            <br />
            <span className="italic text-[var(--gold)]">mid-trip?</span>
          </h2>
          <p className="mt-4 text-[var(--cream)]/80 max-w-md">
            Flight late, heavy rain or a closed attraction? Tap what happened and get fresh plans for{" "}
            <b className="font-medium text-white">{trip.title}</b>.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {[
              [CloudRain, "Bad weather"],
              [Plane, "Delays"],
              [Building2, "Closures"],
            ].map(([I, l]) => {
              const Icon = I as typeof Plane;
              return (
                <span key={l as string} className="glass rounded-full px-4 py-2 inline-flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[var(--gold)]" />
                  {l as string}
                </span>
              );
            })}
          </div>
          <span className="btn-sheen mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--cream)] text-[#3A1812] px-7 py-3.5 font-medium transition-all group-hover:gap-4">
            Rescue my trip <ArrowRight className="w-4 h-4" />
          </span>
        </div>
        <div className="relative h-44 hidden lg:block" aria-hidden>
          <div className="animate-show-a absolute inset-x-0 top-6 glass rounded-2xl p-5 flex items-center gap-4">
            <span className="w-11 h-11 rounded-full bg-[var(--accent)] grid place-items-center">
              <Plane className="w-5 h-5 text-white" />
            </span>
            <div>
              <p className="font-medium">Flight delayed 3 hrs</p>
              <p className="text-xs text-[var(--cream)]/65">Day 1 plans at risk</p>
            </div>
          </div>
          <div className="animate-show-b absolute inset-x-0 top-6 rounded-2xl p-5 flex items-center gap-4 bg-[var(--cream)] text-[#12261D] shadow-xl">
            <span className="w-11 h-11 rounded-full bg-[var(--primary)] grid place-items-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </span>
            <div>
              <p className="font-medium">New plan ready</p>
              <p className="text-xs text-[#12261D]/65">3 options · you approve</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
