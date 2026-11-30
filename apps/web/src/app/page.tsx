"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  CloudRain,
  Plane,
  Building2,
  Plus,
  Minus,
  Clock,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hero } from "@/components/landing/hero";
import { Benefits } from "@/components/landing/benefits";
import { Destinations } from "@/components/landing/destinations";

// Sample scenarios for the interactive landing page disruption teaser
const LANDING_SCENARIOS = [
  {
    id: "WEATHER",
    title: "Day 2: Heavy Monsoon Rain in Kerala",
    icon: <CloudRain className="w-4 h-4 text-[#B85D38]" />,
    tag: "Meteorological Alert",
    impact: "Coastal squall swells backwater jetty; high wind advisory across Fort Kochi.",
    diffs: [
      {
        type: "CANCELLED" as const,
        title: "Fort Kochi Chinese Fishing Nets Walk",
        time: "09:00 – 11:00",
        note: "Outdoor promenade closed due to heavy downpour. Automatic refund initiated.",
      },
      {
        type: "ADDED" as const,
        title: "Mattancherry Dutch Palace & Spice Museum",
        time: "13:30 – 16:00 • ₹1,200",
        note: "100% weather-sheltered heritage gallery with covered cab pickup.",
      },
      {
        type: "SHIFTED" as const,
        title: "Sunset Backwater Sadya Dinner",
        time: "19:00 → 20:30 (+1h 30m)",
        note: "Rescheduled with kitchen host to align with calmer evening tide.",
      },
    ],
    savingsText: "-₹800 Net Savings",
    isSavings: true,
  },
  {
    id: "FLIGHT",
    title: "Day 1: Flight Delayed 4 Hours into Milan",
    icon: <Plane className="w-4 h-4 text-[#B85D38]" />,
    tag: "Aviation Live Updates",
    impact: "Headwinds delay Malpensa arrival from 09:00 to 13:00.",
    diffs: [
      {
        type: "SHIFTED" as const,
        title: "Malpensa Express to Milano Centrale",
        time: "10:45 → 14:15 (+3h 30m)",
        note: "Automatically moved to a later airport rail departure.",
      },
      {
        type: "SHIFTED" as const,
        title: "Boutique Stay Check-in near Brera",
        time: "12:15 → 15:45 (+3h 30m)",
        note: "Front desk notified of late arrival; luggage drop held until afternoon.",
      },
      {
        type: "CANCELLED" as const,
        title: "Midday Duomo di Milano Rooftop Climb",
        time: "14:00 – 15:30",
        note: "Window missed; swapped to an unhurried aperitivo in Navigli.",
      },
    ],
    savingsText: "₹0 Neutral Balance",
    isSavings: false,
  },
  {
    id: "VENUE",
    title: "Day 2: Courtyard Restoration at Virupaksha Temple",
    icon: <Building2 className="w-4 h-4 text-[#B85D38]" />,
    tag: "Facility Notice",
    impact: "Scheduled temple festival preparations restrict afternoon entry in Hampi.",
    diffs: [
      {
        type: "CANCELLED" as const,
        title: "Afternoon Temple Bazaar Walk",
        time: "14:30 – 17:00",
        note: "Entry pass released with zero cancellation penalty.",
      },
      {
        type: "ADDED" as const,
        title: "Lotus Mahal & Queen’s Bath Heritage Tour",
        time: "14:00 – 16:30 • ₹950",
        note: "Shaded royal enclosure pavilions with an on-site local historian.",
      },
      {
        type: "SHIFTED" as const,
        title: "Hemakuta Hill Sunset Overlook",
        time: "17:30 → 18:00 (+30m)",
        note: "Aligned with golden hour across the granite boulder valley.",
      },
    ],
    savingsText: "+₹350 Adjustment",
    isSavings: false,
  },
];

export default function HomePage() {
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const activeScenario = LANDING_SCENARIOS[activeScenarioIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink-primary)] selection:bg-[#E2ECE5] selection:text-[#17382B]">
      

      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-default)] bg-[var(--canvas)]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo & Brand Wordmark */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white shadow-xs">
              <Compass className="w-5 h-5 text-[#E0EFE6]" />
            </div>
            <div>
              <span className="font-serif tracking-widest text-lg uppercase font-semibold text-[var(--ink-primary)] block leading-none">
                Trip Genie
              </span>
              <span className="text-[10px] tracking-widest uppercase font-mono text-[var(--ink-tertiary)] block mt-0.5">
                Smarter travel planning
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[var(--ink-secondary)]">
            <a href="#how-it-works" className="hover:text-[var(--primary)] transition-colors">
              How it works
            </a>
            <a href="#features" className="hover:text-[var(--primary)] transition-colors">
              Features
            </a>
            <a href="#trips" className="hover:text-[var(--primary)] transition-colors">
              Destinations
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm" className="gap-2 shadow-xs">
                <span>Get started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <Hero />

      {/* 3. INTERACTIVE DISRUPTION RECOVERY IN 30 SECONDS */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-[var(--surface)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-muted)] px-3 py-1 rounded-full border border-[var(--accent)]/20">
              The Core Differentiator
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[var(--ink-primary)]">
              When disaster strikes, observe the recovery in real time.
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)] font-sans">
              Choose an incident scenario below to see how Trip Genie isolates the conflict, ripples through downstream reservations, and renders an actionable visual diff.
            </p>
          </div>

          {/* Scenario Selector Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {LANDING_SCENARIOS.map((sc, idx) => {
              const isSelected = activeScenarioIdx === idx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setActiveScenarioIdx(idx)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all duration-150 select-none ${
                    isSelected
                      ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm scale-102"
                      : "bg-[var(--surface-muted)] text-[var(--ink-secondary)] border-[var(--border-default)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  {sc.icon}
                  <span className="font-semibold">{sc.title}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Diff Display Card */}
          <div className="max-w-4xl mx-auto rounded-2xl border border-[var(--border-default)] bg-[var(--canvas)] p-6 sm:p-8 shadow-md space-y-6">
            {/* Header of Active Disruption */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-default)]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="accent" size="sm">
                    {activeScenario.tag}
                  </Badge>
                  <span className="text-xs font-mono text-[var(--ink-tertiary)]">
                    Scenario 0{activeScenarioIdx + 1}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  {activeScenario.title}
                </h3>
                <p className="text-xs text-[var(--status-cancelled-text)] font-medium">
                  {activeScenario.impact}
                </p>
              </div>

              {/* Financial delta chip */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold self-start sm:self-auto ${
                  activeScenario.isSavings
                    ? "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border border-[var(--status-confirmed-border)]"
                    : "bg-[var(--status-shifted-bg)] text-[var(--status-shifted-text)] border border-[var(--status-shifted-border)]"
                }`}
              >
                {activeScenario.isSavings ? (
                  <TrendingDown className="w-3.5 h-3.5" />
                ) : (
                  <TrendingUp className="w-3.5 h-3.5" />
                )}
                <span>{activeScenario.savingsText}</span>
              </div>
            </div>

            {/* Semantic Visual Changes */}
            <div className="space-y-3">
              <p className="text-[10px] uppercase font-mono tracking-wider font-semibold text-[var(--ink-tertiary)]">
                Automatic schedule adjustments
              </p>

              {activeScenario.diffs.map((diff, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border text-xs space-y-1 transition-all ${
                    diff.type === "ADDED"
                      ? "bg-[var(--status-confirmed-bg)]/70 border-[var(--status-confirmed-border)]"
                      : diff.type === "CANCELLED"
                      ? "bg-[var(--status-cancelled-bg)]/70 border-[var(--status-cancelled-border)] opacity-85"
                      : "bg-[var(--status-shifted-bg)]/70 border-[var(--status-shifted-border)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-semibold text-[11px] ${
                        diff.type === "ADDED"
                          ? "text-[var(--status-confirmed-text)]"
                          : diff.type === "CANCELLED"
                          ? "text-[var(--status-cancelled-text)]"
                          : "text-[var(--status-shifted-text)]"
                      }`}
                    >
                      {diff.type === "ADDED" && <Plus className="w-3.5 h-3.5" />}
                      {diff.type === "CANCELLED" && <Minus className="w-3.5 h-3.5" />}
                      {diff.type === "SHIFTED" && <Clock className="w-3.5 h-3.5" />}
                      <span>{diff.type} ACTIVITY</span>
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
                      {diff.time}
                    </span>
                  </div>
                  <p
                    className={`font-semibold text-sm ${
                      diff.type === "CANCELLED"
                        ? "line-through text-[var(--ink-tertiary)]"
                        : "text-[var(--ink-primary)]"
                    }`}
                  >
                    {diff.title}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                    {diff.note}
                  </p>
                </div>
              ))}
            </div>

            {/* Simulated Human Approval Call-to-Action */}
            <div className="pt-4 border-t border-[var(--border-default)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <span>
                  Requires explicit human authorization before Version 2 activation.
                </span>
              </div>
              <Link href="/register">
                <Button variant="primary" size="sm" className="gap-2 shadow-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Try with Your Trip &rarr;</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE TRIPARTITE OPERATIONAL ARCHITECTURE */}
      <Benefits />

      {/* 5. CURATED EXPEDITIONS SHOWCASE */}
      <Destinations />

      {/* 6. EDITORIAL TRAVEL QUOTE */}
      <section className="py-20 bg-[var(--primary)] text-white text-center px-4 relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <blockquote className="font-serif text-2xl sm:text-4xl italic font-normal leading-snug">
            &ldquo;Travel is fatal to prejudice, bigotry, and narrow-mindedness, and many of our people need it sorely on these accounts.&rdquo;
          </blockquote>
          <cite className="block text-xs uppercase tracking-widest font-mono text-white/60 not-italic">
            — Mark Twain, Innocents Abroad
          </cite>
        </div>
      </section>

      {/* 7. REFINED EDITORIAL FOOTER */}
      <footer className="border-t border-[var(--border-default)] bg-[var(--canvas)] py-12 text-xs text-[var(--ink-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white">
              <Compass className="w-4 h-4 text-[#E0EFE6]" />
            </div>
            <div>
              <span className="font-serif tracking-widest text-sm uppercase font-semibold text-[var(--ink-primary)] block">
                Trip Genie
              </span>
              <span className="text-[10px] font-mono text-[var(--ink-tertiary)]">
                Smarter travel planning
              </span>
            </div>
          </div>

          <p className="text-center sm:text-right text-[11px] text-[var(--ink-tertiary)]">
            © {new Date().getFullYear()} Trip Genie. Engineered with Next.js, Express, Prisma, and our smart planner.
          </p>
        </div>
      </footer>
    </div>
  );
}