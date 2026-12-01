"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Plus } from "lucide-react";
import { UserMenu } from "@/components/layout/user-menu";
import "@/components/ui/motion.css";

const LINKS = [
  { label: "My trips", href: "/dashboard" },
  { label: "Saved places", href: "/saved-places" },
  { label: "Activity", href: "/activity" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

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
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
        <div
          className={`mx-auto max-w-6xl flex items-center justify-between gap-4 rounded-full border border-white/10 backdrop-blur-xl text-[var(--cream)] px-3 sm:px-4 transition-all duration-500 ${
            scrolled ? "h-14 bg-[#12261D]/95 shadow-2xl" : "h-16 bg-[#12261D]/85 shadow-lg"
          }`}
        >
          <Link href="/dashboard" className="group flex items-center gap-2.5 pl-1">
            <span className="w-9 h-9 rounded-full bg-[var(--gold)]/90 grid place-items-center text-[#12261D] transition-transform duration-700 group-hover:rotate-[360deg]">
              <Compass className="w-5 h-5" />
            </span>
            <span className="font-serif text-lg tracking-wide hidden sm:block">Trip Genie</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`relative px-4 py-2 text-sm transition-colors after:absolute after:bottom-0.5 after:left-1/2 after:h-px after:-translate-x-1/2 after:bg-[var(--gold)] after:transition-all after:duration-300 hover:text-white hover:after:w-6 ${
                    active ? "text-[var(--gold)] after:w-6" : "text-[var(--cream)]/75 after:w-0"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/trips/new"
              className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-4 py-2 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Plan a trip</span>
              <span className="sm:hidden">Plan</span>
            </Link>
            <UserMenu />
          </div>
        </div>
      </header>
    </>
  );
}
