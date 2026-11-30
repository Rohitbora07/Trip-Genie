import type { ScenicVariant } from "@/components/ui/scenic";

/** Single source of truth for marketing copy & sample data (previously hardcoded across pages). */
export const BRAND = { name: "Trip Genie", tagline: "Trips that adapt when plans change." };

export const DEMO_LOGIN = {
  email: process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "",
  password: process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "",
};

export const HERO_STATS = [
  { value: "3", label: "recovery options per disruption" },
  { value: "<2 min", label: "from alert to a new plan" },
  { value: "100%", label: "changes need your approval" },
];

export type Vibe = "mountains" | "beaches" | "heritage" | "spiritual";

export interface Destination {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  days: number;
  fromPrice: number; // sample per-person pricing in INR
  best: string; // human-readable best season
  months: number[]; // 1-12, used for "perfect for this month" picks
  vibe: Vibe;
  tags: string[];
  variant: ScenicVariant;
  seed: number;
  image?: string; // optional override; default is /images/destinations/<slug>.jpg
}

export const DESTINATIONS: Destination[] = [
  { slug: "kerala", name: "Kerala Backwaters", region: "Kerala", tagline: "Houseboats, coconut palms and slow golden-hour canals.", days: 6, fromPrice: 24000, best: "Sep – Mar", months: [9, 10, 11, 12, 1, 2, 3], vibe: "beaches", tags: ["Backwaters", "Wellness"], variant: "alpine", seed: 2 },
  { slug: "ladakh", name: "Ladakh", region: "Leh – Ladakh", tagline: "High mountain passes, mirror lakes and monasteries in thin air.", days: 7, fromPrice: 32000, best: "May – Sep", months: [5, 6, 7, 8, 9], vibe: "mountains", tags: ["Adventure", "Lakes"], variant: "lagoon", seed: 3 },
  { slug: "varanasi", name: "Varanasi", region: "Uttar Pradesh", tagline: "Dawn boat rides and evening aarti on the Ganga.", days: 3, fromPrice: 14000, best: "Oct – Mar", months: [10, 11, 12, 1, 2, 3], vibe: "spiritual", tags: ["Spiritual", "Ghats"], variant: "dusk", seed: 5 },
  { slug: "rishikesh", name: "Rishikesh", region: "Uttarakhand", tagline: "Riverside temples, white-water rafting and Himalayan foothills.", days: 4, fromPrice: 12000, best: "Sep – Jun", months: [9, 10, 11, 12, 1, 2, 3, 4, 5, 6], vibe: "spiritual", tags: ["River", "Mountains"], variant: "alpine", seed: 7 },
  { slug: "virupaksha-temple", name: "Virupaksha Temple", region: "Hampi & Pattadakal, Karnataka", tagline: "Carved sandstone pillars, ancient shrines and sunset courtyards.", days: 3, fromPrice: 11000, best: "Oct – Feb", months: [10, 11, 12, 1, 2], vibe: "heritage", tags: ["Heritage", "Architecture"], variant: "desert", seed: 9 },
  { slug: "duomo-di-milano", name: "Duomo di Milano", region: "Milan, Italy", tagline: "Gothic marble spires, twilight piazzas and espresso bars.", days: 4, fromPrice: 68000, best: "Apr – Oct", months: [4, 5, 6, 7, 8, 9, 10], vibe: "heritage", tags: ["Architecture", "City"], variant: "dusk", seed: 6 },
  { slug: "swiss-alps", name: "Swiss Alps", region: "Switzerland", tagline: "Green alpine valleys, scenic rail lines and mountain peaks.", days: 6, fromPrice: 95000, best: "Jun – Sep", months: [6, 7, 8, 9, 12, 1, 2], vibe: "mountains", tags: ["Mountains", "Rail"], variant: "alpine", seed: 1 },
  { slug: "amalfi", name: "Amalfi Coast", region: "Italy", tagline: "Cliffside pastel villages and sun-drenched Mediterranean coves.", days: 5, fromPrice: 82000, best: "May – Sep", months: [5, 6, 7, 8, 9], vibe: "beaches", tags: ["Coast", "Food"], variant: "coast", seed: 4 },
  { slug: "marrakech", name: "Marrakech", region: "Morocco", tagline: "Tranquil courtyard riads, tiled plunge pools and spice souks.", days: 5, fromPrice: 48000, best: "Oct – Apr", months: [10, 11, 12, 1, 2, 3, 4], vibe: "heritage", tags: ["Riads", "Markets"], variant: "desert", seed: 8 },
  { slug: "lisbon", name: "Lisbon", region: "Portugal", tagline: "Terracotta hillsides, historic domes and Atlantic light.", days: 4, fromPrice: 62000, best: "Mar – Oct", months: [3, 4, 5, 6, 7, 8, 9, 10], vibe: "beaches", tags: ["City", "Coast"], variant: "coast", seed: 10 },
];

export const VIBES: { id: Vibe; label: string; blurb: string; image: string; variant: ScenicVariant; seed: number }[] = [
  { id: "mountains", label: "Mountains", blurb: "Passes, peaks and cold-air mornings", image: "/images/dashboard/vibe-mountains.jpg", variant: "lagoon", seed: 3 },
  { id: "beaches", label: "Beaches & Backwaters", blurb: "Palm sunsets, coastlines and slow waters", image: "/images/dashboard/vibe-beaches.jpg", variant: "coast", seed: 4 },
  { id: "heritage", label: "Palaces & Heritage", blurb: "Historic castles, carved temples and grand architecture", image: "/images/dashboard/vibe-heritage.jpg", variant: "desert", seed: 1 },
  { id: "spiritual", label: "Spiritual & Sacred", blurb: "Mountain shrines, ghats and quiet rituals", image: "/images/dashboard/vibe-spiritual.jpg", variant: "dusk", seed: 5 },
];

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every photo slot on the site. Drop a file at the listed path (under apps/web/public) and it replaces the illustration. */
const img = (p: string) => `/images/${p}`;
export const IMAGES = {
  hero: img("hero.png"),
  auth: [img("auth/1.jpg"), img("auth/2.png"), img("auth/3.png")],
  features: { plan: img("features/plan.jpg"), alerts: img("features/alerts.jpg"), approve: img("features/approve.jpg") },
  destination: (slug: string) => img(`destinations/${slug}.jpg`),
};

export const AUTH_SLIDES = [
  { place: "Tokyo & Kyoto, Japan", line: "Lantern-lit evenings, planned for you.", variant: "lagoon", seed: 3 },
  { place: "Swiss Alps, Switzerland", line: "Scenic mountain rails, zero scheduling stress.", variant: "alpine", seed: 2 },
  { place: "Mediterranean Coast", line: "Long harbour afternoons. We’ll watch the clock.", variant: "coast", seed: 4 },
] as const;

export const slugify = (s: string) => s.toLowerCase().split(",")[0].trim().replace(/[^a-z0-9]+/g, "-");

const DESTINATION_IMAGE_ALIASES: Array<[string[], string]> = [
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

/** Match any trip destination string (e.g. "Hampi, Karnataka" or "Milan, Italy") to its local photo path. */
export function imageForDestination(destination: string): string {
  const lower = destination.toLowerCase();
  const match = DESTINATION_IMAGE_ALIASES.find(([keywords]) =>
    keywords.some((kw) => lower.includes(kw))
  );
  return IMAGES.destination(match ? match[1] : slugify(destination));
}

export const DASHBOARD_BANNER = "/images/dashboard/banner.jpg";
