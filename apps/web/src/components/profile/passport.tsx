"use client";

import type { ComponentType, CSSProperties } from "react";
import Link from "next/link";
import { Compass, ShieldAlert } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { CountUp } from "@/components/dashboard/dashboard-parts";
import type { Trip, User } from "@/types/api";

const pad = (s: string, n = 44) => (s + "<".repeat(n)).slice(0, n);
const clean = (s: string) => s.toUpperCase().replace(/[^A-Z ]/g, "").trim().replace(/ +/g, "<");
const INK = ["#B85D38", "#2F6B4F", "#3A4A7A", "#8A5A2B"];
const TILT = [-9, 6, -4, 8, -7, 3];

export function Passport({ user }: { user: User }) {
  const parts = (user.name || user.email.split("@")[0]).trim().split(/\s+/);
  const given = parts[0];
  const sur = parts.slice(1).join(" ") || parts[0];
  const no = `TG${user.id.replace(/-/g, "").slice(0, 7).toUpperCase()}`;
  const parsed = new Date(user.createdAt);
  const validDate = !Number.isNaN(parsed.getTime());
  const yymmdd = validDate
    ? `${String(parsed.getFullYear()).slice(2)}${String(parsed.getMonth() + 1).padStart(
        2,
        "0"
      )}${String(parsed.getDate()).padStart(2, "0")}`
    : "000000";
  const issuedText = validDate
    ? parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "—";
  const verifyHref = `/verify-email${
    user.email ? `?email=${encodeURIComponent(user.email)}` : ""
  }`;

  const Field = ({ l, v }: { l: string; v: string }) => (
    <div className="min-w-0">
      <p className="text-[9px] uppercase tracking-[0.25em] text-[#6B5F46]">{l}</p>
      <p className="font-mono text-sm sm:text-base text-[#1E2A22] truncate">{v}</p>
    </div>
  );

  return (
    <section className="animate-fade-up grid md:grid-cols-[17rem_1fr] rounded-[2rem] overflow-hidden shadow-2xl border border-black/10">
      <div className="relative grain bg-gradient-to-br from-[#1F4535] to-[#12261D] text-[var(--gold)] p-8 flex md:flex-col items-center justify-between gap-6 text-center">
        <p className="hidden md:block text-[10px] tracking-[0.45em]">TRIP GENIE · INDIA</p>
        <span className="w-20 h-20 md:w-28 md:h-28 rounded-full border-2 border-[var(--gold)]/70 grid place-items-center animate-float shrink-0">
          <Compass className="w-10 h-10 md:w-14 md:h-14" />
        </span>
        <div>
          <p className="font-serif text-3xl md:text-4xl tracking-[0.25em]">PASSPORT</p>
          <p className="text-[10px] tracking-[0.35em] mt-1">TRAVEL DOCUMENT</p>
        </div>
      </div>
      <div className="relative bg-[#F3ECDC] p-6 sm:p-9 overflow-hidden">
        <Compass
          aria-hidden
          className="absolute -right-10 -bottom-10 w-72 h-72 text-[#17382B]/[0.05]"
        />
        <div className="relative grid sm:grid-cols-[8.5rem_1fr] gap-6">
          <div className="relative w-32 h-40 sm:w-full sm:h-44 rounded-xl overflow-hidden bg-[var(--primary)] ring-1 ring-black/15 mx-auto sm:mx-0 btn-sheen">
            {user.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="w-full h-full grid place-items-center font-serif text-6xl text-[var(--gold)]">
                {given.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 content-start">
            <div className="col-span-2">
              <Field
                l="Surname / given name"
                v={`${sur} ${given === sur ? "" : given}`.trim()}
              />
            </div>
            <Field l="Passport no." v={no} />
            <Field
              l="Status"
              v={user.status === "ACTIVE" || !user.status ? "Active" : user.status}
            />
            <Field l="Date of issue" v={issuedText} />
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#6B5F46]">Identity</p>
              {user.isEmailVerified ? (
                <span className="inline-block mt-1 -rotate-6 border-2 border-double border-[#2F6B4F] text-[#2F6B4F] rounded px-2 py-0.5 text-xs font-bold tracking-widest">
                  VERIFIED
                </span>
              ) : (
                <Link
                  href={verifyHref}
                  className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-[#8A5A2B]"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Verify email
                </Link>
              )}
            </div>
            <div className="col-span-2">
              <Field l="Email" v={user.email} />
            </div>
          </div>
        </div>
        <div
          className="relative mt-6 pt-4 border-t border-dashed border-[#17382B]/30 font-mono text-[10px] sm:text-xs leading-5 tracking-[0.15em] text-[#17382B]/70 break-all select-none"
          aria-hidden
        >
          <p>{pad(`P<IND${clean(sur)}<<${clean(given)}`)}</p>
          <p>{pad(`${no}<IND${yymmdd}<${user.status === "ACTIVE" ? "A" : "X"}<<<<<<<<<<<<<<<<`)}</p>
        </div>
      </div>
    </section>
  );
}

export function StatTiles({
  items,
}: {
  items: { l: string; n: number; I: ComponentType<{ className?: string }> }[];
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map(({ l, n, I }, i) => (
        <Reveal key={l} delay={i * 80}>
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md p-4 sm:p-6 text-center hover:-translate-y-1 hover:shadow-xl transition-all">
            <I className="w-5 h-5 mx-auto text-[var(--accent)]" />
            <p className="font-serif text-4xl sm:text-5xl text-[var(--primary)] mt-1">
              <CountUp to={n} />
            </p>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--ink-tertiary)] mt-1">
              {l}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function Stamps({ trips }: { trips: Trip[] }) {
  const seen = new Map<string, Trip>();
  [...trips]
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .forEach((t) => {
      const k = t.destination.split(",")[0].trim();
      if (k && !seen.has(k.toLowerCase())) seen.set(k.toLowerCase(), { ...t, destination: k });
    });
  const list = [...seen.values()];
  const slots = Math.max(6, Math.ceil(list.length / 3) * 3);

  return (
    <Reveal>
      <section className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-md p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl">Your stamps</h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              One for every place you’ve planned a trip to.
            </p>
          </div>
          <p className="text-sm font-medium text-[var(--primary)]">{list.length} collected</p>
        </div>
        <div className="mt-8 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {Array.from({ length: slots }).map((_, i) => {
            const t = list[i];
            const dateObj = t ? new Date(t.startDate) : null;
            const stampDate =
              dateObj && !Number.isNaN(dateObj.getTime())
                ? dateObj
                    .toLocaleDateString("en-IN", { month: "short", year: "numeric" })
                    .toUpperCase()
                : "";
            return t ? (
              <div
                key={t.id}
                style={{ color: INK[i % 4], ["--r" as string]: `${TILT[i % 6]}deg` } as CSSProperties}
                className="relative aspect-square rounded-full border-[3px] border-current grid place-items-center p-2 text-center rotate-[var(--r)] hover:rotate-0 hover:scale-110 transition-transform duration-500 mix-blend-multiply cursor-default"
              >
                <span className="absolute inset-1.5 rounded-full border border-dashed border-current opacity-60" />
                <span className="relative">
                  <span className="block text-[7px] sm:text-[8px] tracking-[0.25em]">
                    TRIP GENIE
                  </span>
                  <span className="block font-serif text-xs sm:text-base uppercase leading-tight break-words">
                    {t.destination}
                  </span>
                  {stampDate && (
                    <span className="block text-[8px] sm:text-[9px] tracking-widest">
                      {stampDate}
                    </span>
                  )}
                </span>
              </div>
            ) : (
              <div
                key={i}
                className="aspect-square rounded-full border-2 border-dashed border-[var(--border-strong)] grid place-items-center text-[var(--border-strong)] font-serif text-2xl"
              >
                ?
              </div>
            );
          })}
        </div>
      </section>
    </Reveal>
  );
}
