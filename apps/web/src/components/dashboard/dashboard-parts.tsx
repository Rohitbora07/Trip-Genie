"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Sun, Users } from "lucide-react";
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
