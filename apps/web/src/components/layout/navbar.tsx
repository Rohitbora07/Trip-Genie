"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Bookmark,
  Compass,
  Menu,
  Plus,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { UserMenu } from "@/components/layout/user-menu";
import { useAuth } from "@/providers/auth-provider";
import { DESTINATIONS } from "@/lib/content";
import "@/components/ui/motion.css";

const MEMBER = [
  { label: "My trips", href: "/dashboard", Icon: Compass },
  { label: "Saved places", href: "/saved-places", Icon: Bookmark },
  { label: "Activity", href: "/activity", Icon: Activity },
];

const GUEST = [
  { label: "How it works", href: "/#how-it-works", Icon: Sparkles },
  { label: "Destinations", href: "/#trips", Icon: Compass },
  { label: "Features", href: "/#features", Icon: Activity },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  const floating = pathname === "/";
  const onDark = floating && !scrolled && !open;
  const links = user ? MEMBER : GUEST;
  const month = new Date().getMonth() + 1;
  const season = DESTINATIONS.filter((d) => d.months.includes(month)).slice(0, 3);

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 16);
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (h: string) =>
    pathname === h || (h === "/dashboard" && pathname.startsWith("/trips"));

  const linkCls = (a: boolean) =>
    `relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
      a
        ? onDark
          ? "bg-white/15 text-[var(--gold)]"
          : "bg-[var(--primary-faint)] text-[var(--primary)]"
        : onDark
        ? "text-[var(--cream)]/80 hover:text-white hover:bg-white/10"
        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-muted)]"
    }`;

  return (
    <>
      <div
        className="fixed top-0 left-0 z-[60] h-[3px] bg-gradient-to-r from-[var(--gold)] to-[var(--accent)] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
      <header className={`${floating ? "fixed inset-x-0" : "sticky"} top-0 z-50`}>
        {/* Season strip */}
        {season.length > 0 && (
          <div
            className={`overflow-hidden bg-[#12261D] text-[var(--cream)] transition-all duration-500 ${
              scrolled || open ? "max-h-0" : "max-h-10"
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-[11px] sm:text-xs">
              <p className="flex items-center gap-2 truncate">
                <Sparkles className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                <span className="truncate">
                  In season now:{" "}
                  <b className="font-medium text-[var(--gold)]">
                    {season.map((d) => d.name).join(" · ")}
                  </b>
                </span>
              </p>
              <Link
                href="/trips/new"
                className="hidden sm:inline-flex items-center gap-1 text-[var(--gold)] hover:gap-2 transition-all shrink-0"
              >
                Plan one <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}

        <div
          className={`transition-all duration-500 ${
            onDark
              ? "bg-gradient-to-b from-black/40 to-transparent text-[var(--cream)]"
              : "bg-[var(--surface-card)]/90 backdrop-blur-xl text-[var(--ink-primary)] border-b border-[var(--border-default)] shadow-[0_8px_30px_-12px_rgba(23,56,43,.25)]"
          }`}
        >
          <div
            className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-500 ${
              scrolled ? "h-16" : "h-20"
            }`}
          >
            <Link
              href={user ? "/dashboard" : "/"}
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 shrink-0"
            >
              <span
                className={`w-11 h-11 rounded-2xl grid place-items-center shadow-lg transition-transform duration-700 group-hover:rotate-[360deg] ${
                  onDark
                    ? "bg-[var(--gold)] text-[#12261D]"
                    : "bg-[var(--primary)] text-[var(--gold)]"
                }`}
              >
                <Compass className="w-6 h-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-serif text-2xl tracking-wide">Trip Genie</span>
                <span
                  className={`hidden sm:block text-[9px] uppercase tracking-[0.3em] ${
                    onDark ? "text-[var(--gold)]" : "text-[var(--accent)]"
                  }`}
                >
                  Plan · Travel · Adapt
                </span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {links.map(({ label, href, Icon }) => (
                <Link key={href} href={href} className={linkCls(isActive(href))}>
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              {!isLoading &&
                (user ? (
                  <>
                    <Link
                      href="/trips/new"
                      className="btn-sheen hidden sm:inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-5 py-2.5 shadow-md transition-all active:scale-95"
                    >
                      <Plus className="w-4 h-4" />
                      Plan a trip
                    </Link>
                    <UserMenu tone={onDark ? "dark" : "light"} />
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className={`hidden sm:block text-sm font-medium px-3 py-2 ${
                        onDark
                          ? "text-[var(--cream)]/85 hover:text-white"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      className="btn-sheen rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-5 py-2.5 shadow-md transition-all active:scale-95"
                    >
                      Get started
                    </Link>
                  </>
                ))}
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label="Menu"
                aria-expanded={open}
                className={`md:hidden w-11 h-11 grid place-items-center rounded-full transition-colors ${
                  onDark ? "hover:bg-white/10" : "hover:bg-[var(--surface-muted)]"
                }`}
              >
                {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile sheet */}
        {open && (
          <div className="md:hidden animate-fade-up absolute inset-x-0 top-full bg-[var(--surface-card)] text-[var(--ink-primary)] border-b border-[var(--border-default)] shadow-2xl rounded-b-3xl p-4 max-h-[calc(100dvh-5rem)] overflow-y-auto">
            {links.map(({ label, href, Icon }, i) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${i * 60}ms` }}
                className="animate-fade-up flex items-center gap-4 rounded-2xl px-4 py-4 text-lg font-medium hover:bg-[var(--surface-muted)]"
              >
                <span className="w-10 h-10 rounded-xl bg-[var(--primary-faint)] text-[var(--primary)] grid place-items-center">
                  <Icon className="w-5 h-5" />
                </span>
                {label}
              </Link>
            ))}
            {user ? (
              <Link
                href="/trips/new"
                onClick={() => setOpen(false)}
                className="btn-sheen mt-3 flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-white py-4 font-medium"
              >
                <Plus className="w-5 h-5" />
                Plan a trip
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="mt-3 flex items-center justify-center rounded-full border border-[var(--border-strong)] py-4 font-medium"
              >
                Sign in
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Mobile tab bar for signed-in users */}
      {user && !floating && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[var(--surface-card)]/95 backdrop-blur-xl border-t border-[var(--border-default)] safe-bottom">
          <ul className="grid grid-cols-5 items-end h-16 px-2">
            {[
              { l: "Trips", h: "/dashboard", I: Compass },
              { l: "Saved", h: "/saved-places", I: Bookmark },
              { l: "Plan", h: "/trips/new", I: Plus, fab: true },
              { l: "Activity", h: "/activity", I: Activity },
              { l: "Me", h: "/profile", I: User },
            ].map(({ l, h, I, fab }) => {
              const a = isActive(h) || (h === "/trips/new" && pathname === h);
              return (
                <li key={h} className="flex justify-center">
                  <Link
                    href={h}
                    className={`flex flex-col items-center justify-end gap-1 pb-2 text-[11px] font-medium transition-colors ${
                      fab ? "-mt-6" : "pt-2"
                    } ${a ? "text-[var(--primary)]" : "text-[var(--ink-tertiary)]"}`}
                  >
                    {fab ? (
                      <span className="w-14 h-14 rounded-full bg-[var(--accent)] text-white grid place-items-center shadow-xl ring-4 ring-[var(--surface-card)] active:scale-90 transition-transform">
                        <I className="w-6 h-6" />
                      </span>
                    ) : (
                      <I className={`w-5 h-5 ${a ? "scale-110" : ""} transition-transform`} />
                    )}
                    {l}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
