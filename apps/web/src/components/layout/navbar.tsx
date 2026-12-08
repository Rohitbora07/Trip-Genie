"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Plus, Menu, X } from "lucide-react";
import { UserMenu } from "@/components/layout/user-menu";
import { useAuth } from "@/providers/auth-provider";
import "@/components/ui/motion.css";

const MEMBER_LINKS = [
  { label: "My trips", href: "/dashboard" },
  { label: "Saved places", href: "/saved-places" },
  { label: "Activity", href: "/activity" },
];
const GUEST_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Destinations", href: "/#trips" },
  { label: "Features", href: "/#features" },
];

/** One header for the whole site: floats over the hero on the landing page, sticks on app pages. */
export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const links = user ? MEMBER_LINKS : GUEST_LINKS;
  const floating = pathname === "/";

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [pathname]);

  return (
    <>
      <div
        className="fixed top-0 left-0 z-50 h-[3px] bg-[var(--gold)] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
      <header className={`${floating ? "fixed inset-x-0" : "sticky"} top-0 z-40 px-3 sm:px-6 pt-3`}>
        <div
          className={`mx-auto max-w-7xl flex items-center justify-between gap-4 rounded-full border border-white/10 backdrop-blur-xl text-[var(--cream)] px-3 sm:px-6 transition-all duration-500 ${
            scrolled ? "h-16 bg-[#12261D]/95 shadow-2xl" : "h-20 bg-[#12261D]/80 shadow-lg"
          }`}
        >
          <Link href={user ? "/dashboard" : "/"} onClick={() => setOpen(false)} className="group flex items-center gap-2.5 pl-1">
            <span className="w-11 h-11 rounded-full bg-[var(--gold)]/90 grid place-items-center text-[#12261D] transition-transform duration-700 group-hover:rotate-[360deg]">
              <Compass className="w-5 h-5" />
            </span>
            <span className="hidden sm:block leading-tight">
              <span className="block font-serif text-xl tracking-wide">Trip Genie</span>
              <span className="block text-[9px] uppercase tracking-[0.3em] text-[var(--gold)]">Plan · Travel · Adapt</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
                    active ? "bg-white/15 text-[var(--gold)]" : "text-[var(--cream)]/75 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {!isLoading &&
              (user ? (
                <>
                  <Link
                    href="/trips/new"
                    className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-4 py-2 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Plan a trip</span>
                    <span className="sm:hidden">Plan</span>
                  </Link>
                  <UserMenu />
                </>
              ) : (
                <>
                  <Link href="/login" className="hidden sm:block text-sm text-[var(--cream)]/85 hover:text-white px-2">
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="btn-sheen rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-5 py-2 transition-all active:scale-95"
                  >
                    Get started
                  </Link>
                </>
              ))}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              className="md:hidden w-9 h-9 grid place-items-center rounded-full hover:bg-white/10"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden animate-fade-up mx-auto max-w-7xl mt-2 rounded-3xl bg-[#12261D]/95 backdrop-blur-xl border border-white/10 p-3 text-[var(--cream)] shadow-2xl">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-3 rounded-2xl hover:bg-white/10"
              >
                {l.label}
              </Link>
            ))}
            {!user && (
              <Link href="/login" onClick={() => setOpen(false)} className="block px-4 py-3 rounded-2xl hover:bg-white/10">
                Sign in
              </Link>
            )}
          </div>
        )}
      </header>
    </>
  );
}
