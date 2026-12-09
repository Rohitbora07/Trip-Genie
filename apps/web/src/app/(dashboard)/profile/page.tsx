"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Compass,
  KeyRound,
  Lock,
  Mail,
  Map as MapIcon,
  MapPin,
  Phone,
  Plane,
  Save,
  ShieldAlert,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { variantFor } from "@/components/ui/scenic";
import { Passport, StatTiles, Stamps } from "@/components/profile/passport";
import { useAuth } from "@/providers/auth-provider";
import { api, ApiError } from "@/lib/api";
import { imageForDestination } from "@/lib/content";
import type { SavedPlaceItem, Trip } from "@/types/api";

const DAY = 86_400_000;
const field =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface)] px-4 py-3 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 transition-all";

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

function fmt(s: string, o: Intl.DateTimeFormatOptions) {
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", o);
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [saved, setSaved] = useState<SavedPlaceItem[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phoneNumber || "");
    }
  }, [user]);

  useEffect(() => {
    void Promise.allSettled([api.trips.getAll(), api.places.getSavedFavorites()]).then(([t, s]) => {
      if (t.status === "fulfilled") setTrips(Array.isArray(t.value) ? t.value : []);
      if (s.status === "fulfilled") setSaved(s.value);
    });
  }, []);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  const dirty = !!user && (name !== (user.name || "") || phone !== (user.phoneNumber || ""));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.auth.updateProfile({
        name: name.trim() || undefined,
        phoneNumber: phone.trim() || null,
      });
      await refreshUser();
      setMessage("Profile updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn’t update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const days = trips.reduce((s, t) => {
      const startMs = new Date(t.startDate).getTime();
      const endMs = new Date(t.endDate).getTime();
      if (Number.isNaN(startMs) || Number.isNaN(endMs)) return s;
      return s + Math.max(1, Math.round((endMs - startMs) / DAY) + 1);
    }, 0);
    const places = new Set(trips.map((t) => t.destination.split(",")[0].trim().toLowerCase())).size;
    return {
      days,
      places,
      recent: [...trips]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    };
  }, [trips]);

  const badges = [
    {
      id: "first",
      label: "First steps",
      hint: "Plan your first trip",
      Icon: Compass,
      have: trips.length,
      need: 1,
    },
    {
      id: "planner",
      label: "Trip planner",
      hint: "Plan 3 trips",
      Icon: Plane,
      have: trips.length,
      need: 3,
    },
    {
      id: "explorer",
      label: "Explorer",
      hint: "Plan trips to 3 places",
      Icon: MapIcon,
      have: stats.places,
      need: 3,
    },
    {
      id: "curator",
      label: "Curator",
      hint: "Save 5 places",
      Icon: Bookmark,
      have: saved.length,
      need: 5,
    },
    {
      id: "verified",
      label: "Verified",
      hint: "Verify your email",
      Icon: BadgeCheck,
      have: user?.isEmailVerified ? 1 : 0,
      need: 1,
    },
  ];
  const earned = badges.filter((b) => b.have >= b.need).length;
  const verifyHref = `/verify-email${
    user?.email ? `?email=${encodeURIComponent(user.email)}` : ""
  }`;

  return (
    <div className="space-y-10 pb-10">
      {user && <Passport user={user} />}

      <StatTiles
        items={[
          { l: "Trips planned", n: trips.length, I: Plane },
          { l: "Days of travel", n: stats.days, I: CalendarDays },
          { l: "Places explored", n: stats.places, I: MapPin },
          { l: "Saved places", n: saved.length, I: Bookmark },
        ]}
      />

      <Stamps trips={trips} />

      {error && (
        <div className="animate-fade-up rounded-2xl bg-[var(--status-disrupted-bg)] border border-[var(--status-disrupted-border)] text-[var(--status-disrupted-text)] px-5 py-4 text-sm flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_24rem] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          <Card title="Personal details" sub="We use these for trip alerts and rescue updates.">
            <form onSubmit={submit} className="space-y-5">
              <label className="block">
                <span className="block text-sm font-medium mb-1.5">Full name</span>
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className={field}
                />
              </label>
              <label className="block">
                <span className="block text-sm font-medium mb-1.5">
                  Phone number{" "}
                  <span className="text-[var(--ink-tertiary)] font-normal">(optional)</span>
                </span>
                <span className="relative block">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ink-tertiary)]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`${field} pl-11`}
                  />
                </span>
              </label>
              <div className="flex items-center justify-between pt-1">
                <span
                  className={`text-xs transition-opacity ${
                    dirty ? "opacity-100 text-[var(--accent)]" : "opacity-0"
                  }`}
                >
                  You have unsaved changes
                </span>
                <button
                  type="submit"
                  disabled={!dirty || saving}
                  className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-3 text-sm font-medium text-white disabled:opacity-40 active:scale-95 transition-all"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </Card>

          <Card
            title="Your trips"
            sub={trips.length ? "Your latest plans." : "You haven’t planned a trip yet."}
            delay={80}
          >
            {stats.recent.length === 0 ? (
              <Link
                href="/trips/new"
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[var(--accent)] text-white px-6 py-3 text-sm font-medium"
              >
                <Plane className="w-4 h-4" />
                Plan your first trip
              </Link>
            ) : (
              <ul className="space-y-3">
                {stats.recent.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/trips/${t.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-[var(--border-default)] p-3 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                    >
                      <span className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-[var(--night)]">
                        <Photo
                          src={imageForDestination(t.destination)}
                          variant={variantFor(t.destination)}
                          seed={t.destination.length}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-lg truncate">{t.title}</p>
                        <p className="text-xs text-[var(--ink-secondary)] truncate">
                          {t.destination} · {fmt(t.startDate, { day: "numeric", month: "short" })} –{" "}
                          {fmt(t.endDate, { day: "numeric", month: "short" })}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[var(--ink-tertiary)] transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {trips.length > 4 && (
              <Link
                href="/dashboard"
                className="mt-4 inline-flex text-sm font-medium text-[var(--primary)] hover:text-[var(--accent)]"
              >
                See all {trips.length} trips →
              </Link>
            )}
          </Card>

          <Card
            title="Saved places"
            sub={saved.length ? `${saved.length} on your wishlist.` : "Nothing saved yet."}
            delay={80}
          >
            {saved.length === 0 ? (
              <Link
                href="/saved-places"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3 text-sm font-medium hover:bg-[var(--night)] hover:text-[var(--cream)] transition-colors"
              >
                <Bookmark className="w-4 h-4" />
                Start your wishlist
              </Link>
            ) : (
              <div className="flex flex-wrap gap-2">
                {saved.slice(0, 8).map((s) => (
                  <Link
                    key={s.id}
                    href="/saved-places"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border-default)] px-4 py-2 text-sm hover:border-[var(--primary)] hover:-translate-y-0.5 transition-all"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                    {s.place.name}
                  </Link>
                ))}
                <Link
                  href="/saved-places"
                  className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-[var(--primary)]"
                >
                  View all
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </Card>
        </div>

        <aside className="space-y-8 lg:sticky lg:top-28">
          <Card title="Account and security">
            <ul className="space-y-4 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                  <Mail className="w-4 h-4" />
                  Email
                </span>
                {user?.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border border-[var(--status-confirmed-border)] px-3 py-1 text-xs font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                ) : (
                  <Link
                    href={verifyHref}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-shifted-bg)] text-[var(--status-shifted-text)] border border-[var(--status-shifted-border)] px-3 py-1 text-xs font-medium"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Verify now
                  </Link>
                )}
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                  <Star className="w-4 h-4" />
                  Account
                </span>
                <span className="font-medium">
                  {user?.status === "ACTIVE" || !user?.status ? "Active" : user.status}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                  <CalendarDays className="w-4 h-4" />
                  Last updated
                </span>
                <span className="font-medium">
                  {user?.updatedAt
                    ? fmt(user.updatedAt, { day: "numeric", month: "short", year: "numeric" })
                    : "—"}
                </span>
              </li>
            </ul>
            <Link
              href="/forgot-password"
              className="group mt-6 flex items-center justify-between rounded-2xl border border-[var(--border-default)] p-4 hover:shadow-md transition-shadow"
            >
              <span className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[var(--primary-faint)] text-[var(--primary)] grid place-items-center">
                  <KeyRound className="w-4 h-4" />
                </span>
                <span>
                  <span className="block font-medium text-sm">Change password</span>
                  <span className="block text-xs text-[var(--ink-secondary)]">
                    We’ll email you a code
                  </span>
                </span>
              </span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Card>

          <Card title="Travel badges" sub={`${earned} of ${badges.length} earned`} delay={80}>
            <ul className="grid grid-cols-2 gap-3">
              {badges.map((b) => {
                const on = b.have >= b.need;
                return (
                  <li
                    key={b.id}
                    title={b.hint}
                    className={`rounded-2xl p-4 text-center border transition-all duration-500 hover:-translate-y-1 ${
                      on
                        ? "bg-[var(--night)] text-[var(--cream)] border-[var(--gold)] shadow-lg"
                        : "bg-[var(--surface)] border-dashed border-[var(--border-strong)] text-[var(--ink-tertiary)]"
                    }`}
                  >
                    <span
                      className={`mx-auto w-11 h-11 rounded-full grid place-items-center ${
                        on
                          ? "bg-[var(--gold)] text-[#12261D]"
                          : "bg-[var(--surface-muted)]"
                      }`}
                    >
                      {on ? <b.Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </span>
                    <p className="mt-2 text-sm font-medium">{b.label}</p>
                    <p className="text-[11px] opacity-70">
                      {on ? "Earned" : `${Math.min(b.have, b.need)} / ${b.need}`}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      </div>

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
