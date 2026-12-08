"use client";

import Link from "next/link";
import { ArrowLeft, Check, Loader2, MapPin, ShieldCheck } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Words } from "@/components/dashboard/dashboard-parts";

const STEPS = ["Tell us what happened", "Choose a new plan", "Approve & go"];

export function RescueHero({ tripId, title, destination, versionLabel, simulating, progressText, stage }: {
  tripId: string; title?: string; destination?: string; versionLabel: string; simulating: boolean; progressText?: string; stage: 1 | 2 | 3;
}) {
  return (
    <section className="animate-fade-up relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain">
      <Photo src="/images/rescue/banner.jpg" variant="lagoon" seed={3} kenburns />
      <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/95 via-[#12261D]/70 to-[#12261D]/30" />
      <div className="relative z-10 p-6 sm:p-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link href={`/trips/${tripId}`} className="glass rounded-full px-4 py-2 inline-flex items-center gap-2 hover:bg-white/20 transition-colors"><ArrowLeft className="w-3.5 h-3.5" />Back to {title || "my trip"}</Link>
          <div className="flex gap-2">
            {destination && <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[var(--gold)]" />{destination}</span>}
            <span className="glass rounded-full px-4 py-2 inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[var(--gold)]" />Plan {versionLabel}</span>
          </div>
        </div>

        <div className="max-w-2xl">
          <p className="animate-fade-up delay-1 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Trip Rescue</p>
          <h1 className="mt-3 font-serif text-5xl sm:text-6xl leading-[1.05]">
            <Words text="Plans changed?" /><br /><Words className="italic text-[var(--gold)]" start={300} text="We’ll fix the rest." />
          </h1>
          <p className="animate-fade-up delay-3 mt-4 text-[var(--cream)]/80 text-lg max-w-xl">Pick what happened. We’ll prepare new plans, and nothing changes until you say yes.</p>
        </div>

        {/* Progress steps */}
        <ol className="grid grid-cols-3 gap-3 max-w-3xl relative">
          <span className="absolute top-5 left-[16%] right-[16%] h-px bg-white/20" />
          <span className="absolute top-5 left-[16%] h-px bg-[var(--gold)] transition-all duration-1000" style={{ width: `${(stage - 1) * 34}%` }} />
          {STEPS.map((s, i) => {
            const n = i + 1, done = n < stage, on = n === stage;
            return (
              <li key={s} className="relative text-center">
                <span className={`mx-auto w-10 h-10 rounded-full grid place-items-center text-sm font-semibold border transition-all duration-700 ${done ? "bg-[var(--gold)] text-[#12261D] border-[var(--gold)]" : on ? "bg-[var(--accent)] text-white border-[var(--accent)] scale-110 shadow-lg" : "glass text-[var(--cream)]/60"}`}>
                  {done ? <Check className="w-4 h-4" /> : n}
                </span>
                <p className={`mt-2 text-xs sm:text-sm transition-colors ${on ? "text-white" : "text-[var(--cream)]/60"}`}>{s}</p>
              </li>
            );
          })}
        </ol>

        {simulating && (
          <div className="animate-fade-up glass rounded-2xl px-5 py-3.5 inline-flex items-center gap-3 text-sm">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--gold)]" />{progressText || "Working on your new plans…"}
          </div>
        )}
      </div>
    </section>
  );
}
