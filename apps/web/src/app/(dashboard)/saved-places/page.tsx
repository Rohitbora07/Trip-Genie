"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BedDouble,
  Bookmark,
  Coffee,
  Loader2,
  MapPin,
  Pencil,
  Plane,
  Plus,
  Search,
  Star,
  StickyNote,
  Trash2,
  Trees,
  Utensils,
  X,
} from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Scenic, type ScenicVariant } from "@/components/ui/scenic";
import { api, ApiError } from "@/lib/api";
import { formatPlaceDetails } from "@/lib/utils";
import type { Place, SavedPlaceItem } from "@/types/api";

const TAGS = [
  { id: "ALL", label: "All", Icon: Bookmark },
  { id: "Must Visit", label: "Must visit", Icon: Star },
  { id: "Stays", label: "Stays", Icon: BedDouble },
  { id: "Dining", label: "Dining", Icon: Utensils },
  { id: "Cafes", label: "Cafés", Icon: Coffee },
  { id: "Nature", label: "Nature", Icon: Trees },
];

const TAG_LOOK: Record<string, { v: ScenicVariant; Icon: typeof Star }> = {
  "Must Visit": { v: "dusk", Icon: Star },
  Stays: { v: "lagoon", Icon: BedDouble },
  Dining: { v: "desert", Icon: Utensils },
  Cafes: { v: "desert", Icon: Coffee },
  Nature: { v: "alpine", Icon: Trees },
};

const IDEAS = ["Amber Fort", "Baga Beach", "Hampi", "Varkala Cliff"];

function ago(s: string) {
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return "recently";
  const d = Math.floor((Date.now() - parsed.getTime()) / 86_400_000);
  if (d < 1) return "today";
  if (d === 1) return "yesterday";
  if (d < 30) return `${d} days ago`;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function SavedPlacesPage() {
  const [saved, setSaved] = useState<SavedPlaceItem[]>([]);
  const [tag, setTag] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [editTag, setEditTag] = useState("Must Visit");

  const load = useCallback(async (t = tag) => {
    setLoading(true);
    setError(null);
    try {
      setSaved(await api.places.getSavedFavorites(t !== "ALL" ? t : undefined));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn’t load your saved places.");
    } finally {
      setLoading(false);
    }
  }, [tag]);

  useEffect(() => {
    void load(tag);
  }, [load, tag]);

  const run = async (query: string) => {
    if (!query.trim()) return;
    setQ(query);
    setSearching(true);
    try {
      setResults(await api.places.search(query.trim(), 6));
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const save = async (p: Place) => {
    setSavingId(p.id);
    setError(null);
    try {
      await api.places.saveToFavorites({
        name: p.name,
        address: p.address || formatPlaceDetails(p).regionLabel || undefined,
        latitude: p.latitude != null ? Number(p.latitude) : undefined,
        longitude: p.longitude != null ? Number(p.longitude) : undefined,
        placeCategory: p.category || "OTHER",
        provider: p.provider || "NOMINATIM",
        providerPlaceId: p.providerPlaceId || p.id,
        category: tag !== "ALL" ? tag : "Must Visit",
      });
      setResults((r) => (r ? r.filter((x) => x.id !== p.id) : r));
      await load(tag);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn’t save that place.");
    } finally {
      setSavingId(null);
    }
  };

  const saveEdit = async (id: string) => {
    try {
      await api.places.updateSavedFavorite(id, { notes, category: editTag });
      setEditId(null);
      await load(tag);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn’t update that place.");
    }
  };

  const remove = async (id: string) => {
    const prev = saved;
    setSaved(saved.filter((s) => s.id !== id));
    try {
      await api.places.removeSavedFavorite(id);
    } catch {
      setSaved(prev);
    }
  };

  return (
    <div className="space-y-10 pb-10">
      <PageHero
        eyebrow="Your wishlist"
        title="Places you love."
        sub="Save spots as you discover them, then drop them into any trip."
        image="/images/saved/banner.jpg"
        variant="coast"
        seed={4}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(q);
          }}
          className="glass rounded-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-2xl"
        >
          <label className="flex-1 flex items-center gap-3 px-4 py-3">
            <Search className="w-4 h-4 text-[var(--gold)] shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a fort, beach, café, trail…"
              className="bg-transparent outline-none w-full text-[var(--cream)] placeholder:text-[var(--cream)]/50"
            />
          </label>
          <button
            type="submit"
            disabled={searching}
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-3 font-medium text-white transition-all active:scale-95"
          >
            {searching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Find places
          </button>
        </form>
      </PageHero>

      {error && (
        <div className="animate-fade-up rounded-2xl bg-[var(--status-disrupted-bg)] border border-[var(--status-disrupted-border)] text-[var(--status-disrupted-text)] px-5 py-4 text-sm flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {results && (
        <section className="animate-fade-up rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl">Search results</h2>
            <button
              type="button"
              onClick={() => setResults(null)}
              aria-label="Close"
              className="w-9 h-9 rounded-full hover:bg-[var(--surface-muted)] grid place-items-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {results.length === 0 ? (
            <p className="text-[var(--ink-secondary)]">
              Nothing found. Try a more specific name, like “Hawa Mahal Jaipur”.
            </p>
          ) : (
            <ul className="grid sm:grid-cols-2 gap-3">
              {results.map((p, i) => (
                <li
                  key={p.id}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className="animate-fade-up flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-default)] p-4 hover:shadow-md transition-shadow"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-[var(--ink-secondary)] truncate">
                      {p.address || formatPlaceDetails(p).regionLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void save(p)}
                    disabled={savingId === p.id}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] text-[var(--cream)] px-4 py-2 text-xs font-medium hover:bg-[var(--night-2)] active:scale-95 transition-all"
                  >
                    {savingId === p.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    Save
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {TAGS.map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setTag(id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm border transition-all duration-300 ${
                  tag === id
                    ? "bg-[var(--primary)] text-[var(--cream)] border-[var(--primary)] shadow-md scale-105"
                    : "bg-[var(--surface-card)] border-[var(--border-default)] text-[var(--ink-secondary)] hover:border-[var(--primary)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
          <p className="text-sm text-[var(--ink-secondary)]">
            {saved.length} saved {saved.length === 1 ? "place" : "places"}
          </p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-72 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] animate-pulse"
              />
            ))}
          </div>
        ) : saved.length === 0 ? (
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-card)]/70 p-10 sm:p-14 text-center">
              <span className="animate-float w-20 h-20 mx-auto rounded-full bg-[var(--primary)] text-[var(--cream)] grid place-items-center shadow-xl">
                <Bookmark className="w-9 h-9" />
              </span>
              <h3 className="font-serif text-3xl mt-6">
                {tag === "ALL" ? "Your wishlist is empty" : `No ${tag.toLowerCase()} saved yet`}
              </h3>
              <p className="text-[var(--ink-secondary)] mt-2">
                Search above, or start with one of these.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {IDEAS.map((idea) => (
                  <button
                    type="button"
                    key={idea}
                    onClick={() => void run(idea)}
                    className="rounded-full border border-[var(--border-strong)] px-5 py-2 text-sm hover:bg-[var(--night)] hover:text-[var(--cream)] hover:-translate-y-0.5 transition-all"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {saved.map((s, i) => {
              const look =
                TAG_LOOK[s.category || ""] ?? { v: "dusk" as ScenicVariant, Icon: Bookmark };
              const editing = editId === s.id;
              return (
                <Reveal key={s.id} delay={(i % 3) * 90}>
                  <article className="group rounded-3xl overflow-hidden bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500">
                    <div className="relative h-32 bg-[var(--night)] overflow-hidden">
                      <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-110">
                        <Scenic variant={look.v} seed={s.place.name.length} />
                      </div>
                      <span className="absolute top-4 left-4 glass rounded-full px-3 py-1 text-xs text-[var(--cream)] inline-flex items-center gap-1.5">
                        <look.Icon className="w-3 h-3 text-[var(--gold)]" />
                        {s.category || "Saved"}
                      </span>
                    </div>
                    <div className="p-6 space-y-3">
                      <h3 className="font-serif text-2xl leading-tight">{s.place.name}</h3>
                      <p className="flex items-start gap-1.5 text-sm text-[var(--ink-secondary)]">
                        <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" />
                        <span className="line-clamp-2">
                          {s.place.address ||
                            formatPlaceDetails(s.place).regionLabel ||
                            "Location saved"}
                        </span>
                      </p>
                      {editing ? (
                        <div className="space-y-3 animate-fade-up">
                          <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Why do you want to go here?"
                            className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)] resize-none"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {TAGS.slice(1).map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setEditTag(t.id)}
                                className={`rounded-full px-3 py-1 text-xs border ${
                                  editTag === t.id
                                    ? "bg-[var(--primary)] text-[var(--cream)] border-[var(--primary)]"
                                    : "border-[var(--border-default)]"
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void saveEdit(s.id)}
                              className="rounded-full bg-[var(--accent)] text-white px-4 py-2 text-xs font-medium"
                            >
                              Save note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditId(null)}
                              className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : s.notes ? (
                        <p className="text-sm italic text-[var(--ink-secondary)] border-l-2 border-[var(--gold)] pl-3">
                          “{s.notes}”
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditId(s.id);
                            setNotes("");
                            setEditTag(s.category || "Must Visit");
                          }}
                          className="inline-flex items-center gap-1.5 text-sm text-[var(--primary)] hover:text-[var(--accent)]"
                        >
                          <StickyNote className="w-4 h-4" />
                          Add a note
                        </button>
                      )}
                      <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between">
                        <span className="text-xs text-[var(--ink-tertiary)]">
                          Saved {ago(s.createdAt)}
                        </span>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/trips/new?destination=${encodeURIComponent(
                              s.place.city || s.place.name
                            )}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-faint)] text-[var(--primary)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--primary)] hover:text-[var(--cream)] transition-colors"
                          >
                            <Plane className="w-3.5 h-3.5" />
                            Plan trip
                          </Link>
                          <button
                            type="button"
                            aria-label="Edit"
                            onClick={() => {
                              setEditId(s.id);
                              setNotes(s.notes || "");
                              setEditTag(s.category || "Must Visit");
                            }}
                            className="p-2 rounded-full text-[var(--ink-tertiary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink-primary)]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Remove"
                            onClick={() => void remove(s.id)}
                            className="p-2 rounded-full text-[var(--ink-tertiary)] hover:bg-[var(--status-cancelled-bg)] hover:text-[var(--status-cancelled-text)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
