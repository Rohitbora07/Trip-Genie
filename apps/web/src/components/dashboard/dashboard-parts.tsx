"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Sun } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { IMAGES, rupees, type Destination } from "@/lib/content";
import type { Trip } from "@/types/api";

/** Live ticking countdown to the next trip. */
export function Countdown({ trip }: { trip: Trip }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(trip.startDate).getTime() - now);
  const parts = [
    { v: Math.floor(ms / 86_400_000), l: "days" },
    { v: Math.floor(ms / 3_600_000) % 24, l: "hrs" },
    { v: Math.floor(ms / 60_000) % 60, l: "min" },
    { v: Math.floor(ms / 1000) % 60, l: "sec" },
  ];
  return (
    <Link href={`/trips/${trip.id}`} className="group glass block rounded-3xl p-6 w-full max-w-sm hover:bg-white/15 transition-colors">
      <p className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] flex items-center gap-2"><CalendarDays className="w-3.5 h-3.5" />Your next trip</p>
      <h3 className="font-serif text-2xl mt-2 flex items-center justify-between">{trip.destination}<ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></h3>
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
    <Link href={`/trips/new?destination=${encodeURIComponent(d.name)}`} className="group relative shrink-0 snap-start w-64 sm:w-72 h-[26rem] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
      <div className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-110"><Photo src={d.image ?? IMAGES.destination(d.slug)} variant={d.variant} seed={d.seed} /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#12261D] via-[#12261D]/25 to-transparent" />
      {highlight && <span className="absolute top-4 left-4 rounded-full bg-[var(--gold)] text-[#12261D] text-[11px] font-semibold px-3 py-1 flex items-center gap-1"><Sun className="w-3 h-3" />In season now</span>}
      <div className="absolute bottom-0 p-5 text-[var(--cream)]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--gold)]">{d.region}</p>
        <h3 className="font-serif text-2xl mt-1">{d.name}</h3>
        <p className="text-sm text-[var(--cream)]/75 mt-1 max-h-0 opacity-0 group-hover:max-h-20 group-hover:opacity-100 transition-all duration-500 overflow-hidden">{d.tagline}</p>
        <div className="mt-3 flex justify-between text-xs text-[var(--cream)]/80"><span>Best: {d.best}</span><span>from <b>{rupees(d.fromPrice)}</b></span></div>
      </div>
    </Link>
  );
}
