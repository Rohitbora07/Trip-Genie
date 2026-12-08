"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { variantFor } from "@/components/ui/scenic";
import { Words } from "@/components/dashboard/dashboard-parts";
import { DASHBOARD_BANNER, DESTINATIONS, IMAGES, imageForDestination, rupees, slugify } from "@/lib/content";

const DEST_KEYWORDS: Array<[string[], string]> = [
  [["kerala", "alleppey", "alappuzha", "kochi", "munnar"], "kerala"],
  [["ladakh", "leh", "pangong"], "ladakh"],
  [["varanasi", "kashi", "banaras"], "varanasi"],
  [["rishikesh", "haridwar"], "rishikesh"],
  [["virupaksha", "hampi", "pattadakal"], "virupaksha-temple"],
  [["duomo", "milan", "milano"], "duomo-di-milano"],
  [["swiss", "alps", "zermatt", "interlaken"], "swiss-alps"],
  [["amalfi", "positano", "sorrento"], "amalfi"],
  [["marrakech", "marrakesh"], "marrakech"],
  [["lisbon", "lisboa"], "lisbon"],
];

const findDest = (name: string) => {
  const q = name.trim().toLowerCase().split(",")[0];
  if (q.length < 3) return undefined;
  const direct =
    DESTINATIONS.find((d) => d.name.toLowerCase() === q || d.slug === slugify(name)) ??
    DESTINATIONS.find(
      (d) => d.name.toLowerCase().startsWith(q) || d.region.toLowerCase().startsWith(q)
    );
  if (direct) return direct;
  const full = name.toLowerCase();
  const hit = DEST_KEYWORDS.find(([kws]) => kws.some((k) => full.includes(k)));
  return hit ? DESTINATIONS.find((d) => d.slug === hit[1]) : undefined;
};

/** Header whose background changes to match the destination being typed. */
export function NewTripHero({ destination, progress }: { destination: string; progress: number }) {
  const d = findDest(destination);
  const slug = d?.slug ?? slugify(destination);
  const src = destination.trim().length > 2 ? (d ? IMAGES.destination(d.slug) : imageForDestination(destination)) : "/images/newtrip/hero.jpg";
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain mb-8">
      <div key={slug || "none"} className="absolute inset-0 animate-fade-in">
        <Photo src={src} variant={d?.variant ?? variantFor(destination || "x")} seed={d?.seed ?? 1} kenburns />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/95 via-[#12261D]/65 to-[#12261D]/25" />
      {[...Array(7)].map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute text-[var(--gold)] animate-float select-none"
          style={{
            left: `${52 + i * 7}%`,
            top: `${12 + ((i * 29) % 60)}%`,
            animationDelay: `${i * 0.7}s`,
            opacity: 0.25 + (i % 3) * 0.2,
            fontSize: 10 + (i % 3) * 8,
          }}
        >
          ✦
        </span>
      ))}
      <div className="relative z-10 p-7 sm:p-12 space-y-6">
        <Link href="/dashboard" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs hover:bg-white/20 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          My trips
        </Link>
        <h1 className="font-serif text-4xl sm:text-6xl leading-[1.05]">
          <Words text="Where does your" />
          <br />
          <Words className="italic text-[var(--gold)]" start={300} text="story begin?" />
        </h1>
        <p className="animate-fade-up delay-3 text-lg text-[var(--cream)]/80 max-w-lg">
          Answer a few quick questions and watch your trip come to life on the right.
        </p>
        <div className="max-w-md">
          <div className="flex justify-between text-xs text-[var(--cream)]/70 mb-2">
            <span>{progress >= 100 ? "Ready for the magic ✦" : "Your trip is taking shape"}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--accent)] transition-all duration-1000 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pops up under the destination field with a photo and a friendly note. */
export function DestinationTeaser({ name, onPick }: { name: string; onPick: (n: string) => void }) {
  const d = findDest(name);
  if (!name.trim()) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[var(--ink-tertiary)]">Not sure yet? Try</span>
        {DESTINATIONS.slice(0, 6).map((x) => (
          <button
            key={x.slug}
            type="button"
            onClick={() => onPick(x.name)}
            className="rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-1.5 hover:border-[var(--primary)] hover:-translate-y-0.5 hover:shadow transition-all"
          >
            {x.name}
          </button>
        ))}
      </div>
    );
  }
  if (!d) return null;
  return (
    <div key={d.slug} className="animate-fade-up relative h-36 rounded-2xl overflow-hidden text-[var(--cream)] shadow-lg">
      <Photo src={IMAGES.destination(d.slug)} variant={d.variant} seed={d.seed} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/90 to-[#12261D]/20" />
      <div className="relative z-10 p-5 h-full flex flex-col justify-end">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          Great pick
        </p>
        <p className="font-serif text-2xl">{d.name}</p>
        <p className="text-sm text-[var(--cream)]/80">
          Best in {d.best} · trips from about {rupees(d.fromPrice)} per person
        </p>
      </div>
    </div>
  );
}

const MESSAGES = (p: string) => [
  `Finding the best places in ${p}…`,
  "Arranging your days…",
  "Adding local food and hidden gems…",
  "Almost ready. Polishing your plan…",
];

/** Full-screen "magic is happening" screen shown while the trip is created. */
export function GeneratingOverlay({ destination }: { destination: string }) {
  const [i, setI] = useState(0);
  const place = destination.split(",")[0].trim() || "your destination";
  const d = findDest(destination);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, 3)), 2600);
    return () => clearInterval(t);
  }, []);
  const path = "M20,150 C200,20 380,200 560,90 S860,10 980,110";
  return (
    <div className="fixed inset-0 z-[60] bg-[var(--night)] text-[var(--cream)] grid place-items-center animate-fade-in">
      <Photo src={d ? IMAGES.destination(d.slug) : DASHBOARD_BANNER} variant={d?.variant ?? "dusk"} seed={d?.seed ?? 1} kenburns className="opacity-50" />
      <div className="absolute inset-0 bg-[#12261D]/75" />
      <div className="relative z-10 w-full max-w-3xl px-6 text-center">
        <svg viewBox="0 0 1000 200" className="w-full h-40 text-[var(--gold)]/70" aria-hidden>
          <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="flight-line" />
          <path d="M22,0 L-12,-12 L-6,0 L-12,12 Z" fill="var(--cream)">
            <animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path={path} />
          </path>
        </svg>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Creating your trip to {place}</p>
        <p key={i} className="animate-fade-up font-serif text-3xl sm:text-4xl mt-4 min-h-[2.5em]">
          {MESSAGES(place)[i]}
        </p>
        <div className="mt-8 mx-auto max-w-xs h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-[var(--gold)] animate-slide-bar" />
        </div>
      </div>
    </div>
  );
}
