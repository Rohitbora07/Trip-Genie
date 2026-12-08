"use client";

import React, { useMemo, useState } from "react";
import { CloudRain, Plane, Building2, Sparkles, Loader2, PenLine, ChevronDown } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import type { DisruptionType } from "@/types/api";

export type { DisruptionType };

export interface DisruptionScenario {
  id: DisruptionType;
  title: string;
  icon: React.ReactNode;
  alertText: string;
  impactDescription: string;
  dayAffected: number;
  delayMinutes: number;
}

interface SimulatorPanelProps {
  destination?: string;
  totalDays?: number;
  onSimulate: (scenario: DisruptionScenario) => void;
  isSimulating?: boolean;
}

const KINDS: { id: DisruptionType; label: string }[] = [
  { id: "WEATHER_ALERT", label: "Bad weather" }, { id: "FLIGHT_DELAY", label: "Flight late" }, { id: "FLIGHT_CANCELLATION", label: "Flight cancelled" },
  { id: "TRANSIT_STRIKE", label: "Road blocked" }, { id: "HOTEL_OVERBOOKING", label: "Hotel problem" }, { id: "ATTRACTION_CLOSURE", label: "Place closed" }, { id: "OTHER", label: "Something else" },
];

export function SimulatorPanel({ destination = "this destination", totalDays = 3, onSimulate, isSimulating = false }: SimulatorPanelProps) {
  const shortDest = destination.split(",")[0].trim() || "your destination";
  const midDay = Math.min(2, Math.max(1, totalDays));

  const tiles = useMemo(() => [
    { scenario: { id: "WEATHER_ALERT" as DisruptionType, title: `Heavy rain on Day ${midDay}`, icon: <CloudRain className="w-6 h-6" />, alertText: `Severe rainfall and visibility warning reported in ${shortDest}.`, impactDescription: `Disrupts outdoor sightseeing on Day ${midDay} and proposes sheltered or rescheduled alternatives.`, dayAffected: midDay, delayMinutes: 120 },
      label: "It’s pouring", blurb: "We’ll move outdoor stops or add indoor ones.", img: "/images/rescue/rain.jpg", variant: "lagoon" as const },
    { scenario: { id: "FLIGHT_DELAY" as DisruptionType, title: "Arriving 3 hours late", icon: <Plane className="w-6 h-6" />, alertText: `Arrival transport into ${shortDest} delayed by 180 minutes.`, impactDescription: "Pushes Day 1 check-in and downstream stops later while preserving priority bookings.", dayAffected: 1, delayMinutes: 180 },
      label: "Running late", blurb: "We’ll shift your day so nothing gets missed.", img: "/images/rescue/delay.jpg", variant: "dusk" as const },
    { scenario: { id: "ATTRACTION_CLOSURE" as DisruptionType, title: `Place closed on Day ${midDay}`, icon: <Building2 className="w-6 h-6" />, alertText: `Unexpected local closure reported around ${shortDest}.`, impactDescription: "Replaces the affected stop with an alternative local experience fitting your budget.", dayAffected: midDay, delayMinutes: 90 },
      label: "It’s closed", blurb: "We’ll swap it for something just as good.", img: "/images/rescue/closed.jpg", variant: "desert" as const },
  ], [shortDest, midDay]);

  const [active, setActive] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [kind, setKind] = useState<DisruptionType>("TRANSIT_STRIKE");
  const [day, setDay] = useState(1);
  const [delay, setDelay] = useState(120);
  const [text, setText] = useState("");

  const submitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSimulating) return;
    setActive("CUSTOM");
    onSimulate({ id: kind, title: `${KINDS.find((k) => k.id === kind)?.label} (Day ${day})`, icon: <PenLine className="w-5 h-5" />, alertText: text.trim(), impactDescription: text.trim(), dayAffected: day, delayMinutes: delay });
  };

  const field = "rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 transition-all";

  return (
    <section className="space-y-6">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">Step 1</p>
        <h2 className="font-serif text-3xl sm:text-4xl mt-1">What happened on your trip?</h2>
        <p className="text-[var(--ink-secondary)] mt-2">Tap the closest match. You can add details below if it’s something else.</p>
      </Reveal>

      <div className="grid md:grid-cols-3 gap-5">
        {tiles.map((t, i) => {
          const selected = active === t.scenario.id, busy = isSimulating && selected;
          return (
            <Reveal key={t.scenario.id} delay={i * 110}>
              <button type="button" disabled={isSimulating} onClick={() => { setActive(t.scenario.id); onSimulate(t.scenario); }}
                className={`group relative w-full h-80 rounded-3xl overflow-hidden text-left text-[var(--cream)] shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl disabled:cursor-wait ${selected ? "ring-4 ring-[var(--gold)]" : ""}`}>
                <div className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-110"><Photo src={t.img} variant={t.variant} seed={i + 2} /></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#12261D] via-[#12261D]/50 to-[#12261D]/10" />
                <span className="absolute top-5 left-5 w-12 h-12 rounded-2xl glass grid place-items-center text-[var(--gold)] transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">{t.scenario.icon}</span>
                <span className="absolute top-5 right-5 glass rounded-full px-3 py-1 text-xs">Day {t.scenario.dayAffected}</span>
                <div className="absolute bottom-0 p-6 w-full">
                  <h3 className="font-serif text-2xl">{t.label}</h3>
                  <p className="text-sm text-[var(--cream)]/75 mt-1">{t.blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-all group-hover:gap-3">
                    {busy ? <><Loader2 className="w-4 h-4 animate-spin" />Finding fixes…</> : <><Sparkles className="w-4 h-4" />Find me a fix</>}
                  </span>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      <Reveal>
        <button type="button" onClick={() => setShowCustom((s) => !s)} className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--primary)] hover:text-[var(--accent)] transition-colors">
          <PenLine className="w-4 h-4" />Something else happened?<ChevronDown className={`w-4 h-4 transition-transform duration-500 ${showCustom ? "rotate-180" : ""}`} />
        </button>
        <div className={`grid transition-all duration-700 ease-out ${showCustom ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"}`}>
          <form onSubmit={submitCustom} className="overflow-hidden">
            <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] p-6 sm:p-8 shadow-md space-y-5">
              <div>
                <p className="text-sm font-medium mb-2">What kind of problem?</p>
                <div className="flex flex-wrap gap-2">
                  {KINDS.map((k) => (
                    <button key={k.id} type="button" onClick={() => setKind(k.id)} className={`rounded-full px-4 py-2 text-sm border transition-all duration-300 ${kind === k.id ? "bg-[var(--primary)] text-[var(--cream)] border-[var(--primary)] scale-105 shadow" : "border-[var(--border-default)] hover:border-[var(--primary)]"}`}>{k.label}</button>
                  ))}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-sm font-medium">Which day?
                  <select value={day} onChange={(e) => setDay(Number(e.target.value))} className={`${field} w-full font-normal`}>
                    {Array.from({ length: Math.max(1, totalDays) }, (_, n) => n + 1).map((d) => <option key={d} value={d}>Day {d}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium">How long is the delay? (minutes)
                  <input type="number" min={15} max={720} step={15} value={delay} onChange={(e) => setDelay(Number(e.target.value) || 60)} className={`${field} w-full font-normal`} />
                </label>
              </div>
              <label className="block space-y-1.5 text-sm font-medium">Tell us in your own words
                <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={`e.g. A landslide closed the road near ${shortDest} for 3 hours`} className={`${field} w-full font-normal resize-none`} />
              </label>
              <button type="submit" disabled={!text.trim() || isSimulating} className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-3 text-sm font-medium text-white disabled:opacity-40 transition-all active:scale-95">
                {isSimulating && active === "CUSTOM" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}Find me a fix
              </button>
            </div>
          </form>
        </div>
      </Reveal>
    </section>
  );
}
