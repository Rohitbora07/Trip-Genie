"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coffee,
  Footprints,
  GitBranch,
  Minus,
  Plus,
  Save,
  Trash2,
  Undo2,
  Zap,
} from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { Words } from "@/components/dashboard/dashboard-parts";
import { variantFor } from "@/components/ui/scenic";
import { imageForDestination } from "@/lib/content";
import { api, ApiError } from "@/lib/api";
import { formatCurrencyAmount } from "@/lib/utils";
import type { Trip } from "@/types/api";
import "@/components/ui/motion.css";

type Pace = "RELAXED" | "MODERATE" | "PACKED";

const PACES: { id: Pace; label: string; hint: string; Icon: typeof Coffee }[] = [
  { id: "RELAXED", label: "Relaxed", hint: "2–3 stops a day", Icon: Coffee },
  { id: "MODERATE", label: "Balanced", hint: "3–4 stops a day", Icon: Footprints },
  { id: "PACKED", label: "Packed", hint: "5–6 stops a day", Icon: Zap },
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "AED", "SGD", "THB"];

const DAY = 86_400_000;
const field =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface)] px-4 py-3 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 transition-all";

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="block text-sm font-medium text-[var(--ink-primary)] mb-1.5">{children}</span>
);

const Card = ({
  title,
  sub,
  children,
  delay = 0,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  delay?: number;
}) => (
  <Reveal delay={delay}>
    <section className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md hover:shadow-xl transition-shadow duration-500 p-6 sm:p-8">
      <h2 className="font-serif text-2xl">{title}</h2>
      {sub && <p className="text-sm text-[var(--ink-secondary)] mt-1">{sub}</p>}
      <div className="mt-6">{children}</div>
    </section>
  </Reveal>
);

export default function TripSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = String(params?.tripId || "");

  const [trip, setTrip] = useState<Trip | null>(null);
  const [title, setTitle] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [travelerCount, setTravelerCount] = useState(1);
  const [pace, setPace] = useState<Pace>("MODERATE");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((d: Trip) => {
    setTrip(d);
    setTitle(d.title);
    setOrigin(d.origin || "");
    setDestination(d.destination);
    setStartDate(d.startDate.slice(0, 10));
    setEndDate(d.endDate.slice(0, 10));
    setBudget(d.budget !== null && d.budget !== undefined ? String(d.budget) : "");
    setCurrency(d.currency || "INR");
    setTravelerCount(d.travelerCount || 1);
    setPace((d.preferences?.pace as Pace) || "MODERATE");
  }, []);

  const loadTrip = useCallback(async () => {
    setIsLoading(true);
    try {
      apply(await api.trips.getById(tripId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn’t load this trip.");
    } finally {
      setIsLoading(false);
    }
  }, [apply, tripId]);

  useEffect(() => {
    if (tripId) void loadTrip();
  }, [loadTrip, tripId]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4500);
    return () => clearTimeout(t);
  }, [message]);

  const dirty =
    !!trip &&
    (title !== trip.title ||
      origin !== (trip.origin || "") ||
      destination !== trip.destination ||
      startDate !== trip.startDate.slice(0, 10) ||
      endDate !== trip.endDate.slice(0, 10) ||
      budget !== (trip.budget != null ? String(trip.budget) : "") ||
      currency !== (trip.currency || "INR") ||
      travelerCount !== (trip.travelerCount || 1) ||
      pace !== ((trip.preferences?.pace as Pace) || "MODERATE"));

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsSaving(true);
    setMessage(null);
    setError(null);
    try {
      await api.trips.update(tripId, {
        title: title.trim(),
        origin: origin.trim() || undefined,
        destination: destination.trim(),
        startDate,
        endDate,
        budget: budget ? Number(budget) : undefined,
        currency,
        travelerCount,
        preferences: { ...(trip?.preferences || {}), pace },
      });
      await loadTrip();
      setMessage("Saved. Your trip details are up to date.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn’t save your changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await api.itineraries.publish(id);
      await loadTrip();
      setMessage("That plan version is now published.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn’t publish that version.");
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.trips.delete(tripId);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn’t delete this trip.");
      setIsDeleting(false);
    }
  };

  const startMs = startDate ? new Date(startDate).getTime() : NaN;
  const endMs = endDate ? new Date(endDate).getTime() : NaN;
  const nights =
    !Number.isNaN(startMs) && !Number.isNaN(endMs)
      ? Math.max(0, Math.round((endMs - startMs) / DAY))
      : 0;
  const code = destination.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase() || "---";
  const perPerson = Number(budget) > 0 ? Math.round(Number(budget) / Math.max(1, travelerCount)) : 0;
  const versions = [...(trip?.itineraries || [])].sort((a, b) => b.version - a.version);
  const heroDest = destination || "x";

  return (
    <div className="space-y-10 pb-28">
      <section className="animate-fade-up relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain">
        <Photo
          src={imageForDestination(heroDest)}
          variant={variantFor(heroDest)}
          seed={destination.length}
          kenburns
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/95 via-[#12261D]/70 to-[#12261D]/35" />
        <div className="relative z-10 p-7 sm:p-10 space-y-6">
          <div className="flex items-center justify-between gap-3 text-xs">
            <Link
              href={`/trips/${tripId}`}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to my trip
            </Link>
            {trip && (
              <span className="glass rounded-full px-4 py-2">
                {trip.status === "ACTIVE"
                  ? "Ongoing"
                  : trip.status === "COMPLETED"
                  ? "Completed"
                  : trip.status === "PLANNED"
                  ? "Planned"
                  : "Draft"}
              </span>
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Trip settings</p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl leading-tight">
              <Words text="Make it exactly yours." />
            </h1>
            <p className="animate-fade-up delay-3 mt-3 text-[var(--cream)]/80 max-w-lg">
              Change the dates, travellers, budget or pace. Your plan versions and a safe delete
              option are at the bottom.
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="animate-fade-up rounded-2xl bg-[var(--status-disrupted-bg)] border border-[var(--status-disrupted-border)] text-[var(--status-disrupted-text)] px-5 py-4 text-sm flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="h-96 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] gap-8 items-start">
          <form id="settings-form" onSubmit={handleSave} className="space-y-8 min-w-0">
            <Card title="The basics" sub="Where you’re going and what you’d like to call it.">
              <div className="grid sm:grid-cols-2 gap-5">
                <label className="sm:col-span-2 block">
                  <Label>Trip name</Label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={field}
                  />
                </label>
                <label className="block">
                  <Label>Starting from</Label>
                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Delhi, India"
                    className={field}
                  />
                </label>
                <label className="block">
                  <Label>Going to</Label>
                  <input
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className={field}
                  />
                </label>
              </div>
            </Card>

            <Card title="When and who" sub="Your itinerary length follows these dates." delay={80}>
              <div className="grid sm:grid-cols-2 gap-5">
                <label className="block">
                  <Label>Start date</Label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => {
                      const nextStart = e.target.value;
                      setStartDate(nextStart);
                      if (endDate && nextStart && nextStart > endDate) {
                        setEndDate(nextStart);
                      }
                    }}
                    className={field}
                  />
                </label>
                <label className="block">
                  <Label>End date</Label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={field}
                  />
                </label>
                <div className="sm:col-span-2 flex items-center justify-between rounded-2xl bg-[var(--surface-muted)]/70 px-5 py-4">
                  <div>
                    <p className="text-sm font-medium">Travellers</p>
                    <p className="text-xs text-[var(--ink-secondary)]">Including you</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      aria-label="Decrease travellers"
                      onClick={() => setTravelerCount((n) => Math.max(1, n - 1))}
                      className="w-10 h-10 rounded-full border border-[var(--border-strong)] grid place-items-center hover:bg-[var(--night)] hover:text-[var(--cream)] active:scale-90 transition-all"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      key={travelerCount}
                      className="animate-fade-up font-serif text-3xl w-8 text-center"
                    >
                      {travelerCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase travellers"
                      onClick={() => setTravelerCount((n) => n + 1)}
                      className="w-10 h-10 rounded-full border border-[var(--border-strong)] grid place-items-center hover:bg-[var(--night)] hover:text-[var(--cream)] active:scale-90 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>

            <Card
              title="Budget and pace"
              sub="We use these when suggesting places and fixes."
              delay={120}
            >
              <div className="grid sm:grid-cols-[1fr_9rem] gap-5">
                <label className="block">
                  <Label>Total budget</Label>
                  <input
                    type="number"
                    min={0}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Optional"
                    className={field}
                  />
                </label>
                <label className="block">
                  <Label>Currency</Label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className={field}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="text-sm font-medium mt-7 mb-3">How packed should your days be?</p>
              <div className="grid grid-cols-3 gap-3">
                {PACES.map(({ id, label, hint, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPace(id)}
                    className={`rounded-2xl border p-4 text-left transition-all duration-300 ${
                      pace === id
                        ? "bg-[var(--night)] text-[var(--cream)] border-[var(--gold)] shadow-xl -translate-y-1"
                        : "bg-[var(--surface)] border-[var(--border-default)] hover:border-[var(--primary)] hover:-translate-y-0.5"
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 ${
                        pace === id ? "text-[var(--gold)]" : "text-[var(--primary)]"
                      }`}
                    />
                    <p className="font-serif text-lg mt-3">{label}</p>
                    <p
                      className={`text-xs ${
                        pace === id ? "text-[var(--cream)]/70" : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      {hint}
                    </p>
                  </button>
                ))}
              </div>
            </Card>

            {versions.length > 0 && (
              <Card
                title="Plan versions"
                sub="Every time your plan changes, we keep the old version. Publish the one you want to share."
                delay={80}
              >
                <ol className="relative space-y-4 pl-8 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-[var(--border-strong)]">
                  {versions.map((it) => (
                    <li
                      key={it.id}
                      className="relative rounded-2xl border border-[var(--border-default)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-3 hover:shadow-md transition-shadow"
                    >
                      <span
                        className={`absolute -left-8 top-5 w-6 h-6 rounded-full grid place-items-center text-white ${
                          it.isCurrent ? "bg-[var(--gold)]" : "bg-[var(--primary)]"
                        }`}
                      >
                        <GitBranch className="w-3 h-3" />
                      </span>
                      <div>
                        <p className="font-medium">
                          Plan v{it.version} · {it.title}
                        </p>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5 flex gap-2">
                          {it.isCurrent && (
                            <span className="rounded-full bg-[var(--gold)]/25 px-2 py-0.5 font-medium">
                              Current
                            </span>
                          )}
                          <span>
                            {it.status === "PUBLISHED" ? "Published" : "Not published yet"}
                          </span>
                        </p>
                      </div>
                      {it.status !== "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() => void handlePublish(it.id)}
                          className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-medium hover:bg-[var(--night)] hover:text-[var(--cream)] transition-colors"
                        >
                          Publish
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              </Card>
            )}

            <Reveal>
              <section className="rounded-3xl border border-[var(--status-cancelled-border)] bg-[var(--status-cancelled-bg)]/40 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl text-[var(--status-cancelled-text)]">
                      Delete this trip
                    </h2>
                    <p className="text-sm text-[var(--ink-secondary)] mt-1 max-w-md">
                      This removes the trip, every plan version and its history. It can’t be
                      undone.
                    </p>
                  </div>
                  {!showDelete && (
                    <button
                      type="button"
                      onClick={() => setShowDelete(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--status-cancelled-border)] text-[var(--status-cancelled-text)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--status-cancelled-text)] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete trip
                    </button>
                  )}
                </div>
                <div
                  className={`grid transition-all duration-700 ${
                    showDelete ? "grid-rows-[1fr] opacity-100 mt-6" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden space-y-3">
                    <label className="block">
                      <Label>
                        Type <b>{trip?.title}</b> to confirm
                      </Label>
                      <input
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        className={field}
                      />
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowDelete(false);
                          setConfirmText("");
                        }}
                        className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm"
                      >
                        Keep my trip
                      </button>
                      <button
                        type="button"
                        disabled={
                          confirmText.trim() !== (trip?.title?.trim() || "") || isDeleting
                        }
                        onClick={() => void handleDelete()}
                        className="rounded-full bg-[var(--status-cancelled-text)] text-white px-5 py-2.5 text-sm font-medium disabled:opacity-40 inline-flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        {isDeleting ? "Deleting…" : "Delete forever"}
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>
          </form>

          {/* Live boarding pass */}
          <aside className="lg:sticky lg:top-28">
            <Reveal>
              <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-xl overflow-hidden">
                <div className="relative h-32 bg-[var(--night)]">
                  <Photo
                    src={imageForDestination(heroDest)}
                    variant={variantFor(heroDest)}
                    seed={destination.length}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/80 to-transparent" />
                  <p className="absolute bottom-3 left-5 font-serif text-4xl tracking-[0.15em] text-[var(--cream)]">
                    {code}
                  </p>
                </div>
                <div className="p-6 space-y-3 text-sm">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--ink-tertiary)]">
                    Live preview
                  </p>
                  <p className="font-serif text-2xl leading-tight">{title || "Untitled trip"}</p>
                  <dl className="grid grid-cols-2 gap-y-3 text-[var(--ink-secondary)]">
                    <div>
                      <dt className="text-[10px] uppercase tracking-widest">Length</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">
                        {nights} {nights === 1 ? "night" : "nights"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-widest">Travellers</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">{travelerCount}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-widest">Pace</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">
                        {PACES.find((p) => p.id === pace)?.label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-widest">Per person</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">
                        {perPerson ? formatCurrencyAmount(perPerson, currency) : "—"}
                      </dd>
                    </div>
                  </dl>
                  <div className="barcode h-8 w-full opacity-60 text-[var(--ink-primary)]" />
                  <Link
                    href={`/trips/${tripId}/disruptions`}
                    className="group flex items-center justify-between text-[var(--accent)] font-medium pt-1"
                  >
                    Open Trip Rescue{" "}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      )}

      {/* Unsaved-changes bar */}
      <div
        className={`fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-500 ${
          dirty ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-3 rounded-full bg-[#12261D]/95 backdrop-blur-xl text-[var(--cream)] pl-6 pr-2 py-2 shadow-2xl border border-white/10">
          <span className="text-sm hidden sm:block">You have unsaved changes</span>
          <button
            type="button"
            onClick={() => trip && apply(trip)}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm hover:bg-white/10 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
            Reset
          </button>
          <button
            type="submit"
            form="settings-form"
            disabled={isSaving}
            className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60 transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {/* Success toast */}
      <div
        className={`fixed top-28 right-4 sm:right-8 z-50 transition-all duration-500 ${
          message ? "translate-x-0 opacity-100" : "translate-x-[120%] opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--status-confirmed-border)] shadow-2xl px-5 py-4 text-sm">
          <CheckCircle2 className="w-5 h-5 text-[var(--status-confirmed-text)]" />
          {message}
        </div>
      </div>
    </div>
  );
}
