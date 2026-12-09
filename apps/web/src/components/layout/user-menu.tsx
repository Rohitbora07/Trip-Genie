"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bookmark,
  ChevronDown,
  Compass,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

const ITEMS = [
  { label: "My trips", hint: "Everything you’ve planned", href: "/dashboard", Icon: Compass },
  { label: "Saved places", hint: "Your wishlist", href: "/saved-places", Icon: Bookmark },
  { label: "Activity", hint: "Plans we’ve prepared", href: "/activity", Icon: Activity },
  { label: "My profile", hint: "Passport, stamps and badges", href: "/profile", Icon: UserIcon },
];

export function UserMenu({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { user, isLoading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, []);

  if (isLoading) {
    return <div className="w-10 h-10 rounded-full bg-[var(--surface-muted)] animate-pulse" />;
  }
  if (!user) {
    return (
      <Link href="/login" className="text-sm font-medium px-3 py-2">
        Sign in
      </Link>
    );
  }

  const first = (user.name || user.email.split("@")[0]).split(" ")[0];
  const initial = first.charAt(0).toUpperCase();
  const dark = tone === "dark";
  const verifyHref = `/verify-email${
    user.email ? `?email=${encodeURIComponent(user.email)}` : ""
  }`;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-full border p-1 lg:pr-3 transition-all active:scale-95 ${
          dark
            ? "border-white/25 hover:bg-white/10 text-[var(--cream)]"
            : "border-[var(--border-default)] hover:bg-[var(--surface-muted)] text-[var(--ink-primary)]"
        }`}
      >
        {user.avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={user.avatarUrl}
            alt=""
            className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--gold)]"
          />
        ) : (
          <span className="w-10 h-10 rounded-full bg-[var(--gold)] text-[#12261D] font-serif text-lg grid place-items-center ring-2 ring-[var(--gold)]/40">
            {initial}
          </span>
        )}
        <span className="hidden lg:block text-sm font-medium max-w-[7rem] truncate">{first}</span>
        <ChevronDown
          className={`hidden lg:block w-4 h-4 opacity-60 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop absolute right-0 mt-3 w-[min(19rem,calc(100vw-2rem))] origin-top-right rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-2xl p-2 z-50 text-[var(--ink-primary)]"
        >
          <div className="rounded-2xl bg-[var(--night)] text-[var(--cream)] p-4 flex items-center gap-3 grain relative overflow-hidden">
            <span className="w-12 h-12 rounded-full bg-[var(--gold)] text-[#12261D] font-serif text-xl grid place-items-center shrink-0">
              {initial}
            </span>
            <div className="min-w-0 relative">
              <p className="font-serif text-xl leading-tight truncate">
                {user.name || "Traveller"}
              </p>
              <p className="text-xs text-[var(--cream)]/70 truncate">{user.email}</p>
            </div>
          </div>
          <div className="px-4 pt-3 pb-1">
            {user.isEmailVerified ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-confirmed-text)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Email verified
              </span>
            ) : (
              <Link
                href={verifyHref}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-shifted-text)]"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Verify your email
              </Link>
            )}
          </div>
          <div className="py-1">
            {ITEMS.map(({ label, hint, href, Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--surface-muted)] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-[var(--primary-faint)] text-[var(--primary)] grid place-items-center transition-transform group-hover:scale-110 group-hover:rotate-6">
                  <Icon className="w-4 h-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-xs text-[var(--ink-tertiary)]">{hint}</span>
                </span>
              </Link>
            ))}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void logout();
            }}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 mt-1 border-t border-[var(--border-default)] text-[var(--status-cancelled-text)] hover:bg-[var(--status-cancelled-bg)] transition-colors"
          >
            <span className="w-9 h-9 rounded-lg grid place-items-center">
              <LogOut className="w-4 h-4" />
            </span>
            <span className="text-sm font-medium">Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
