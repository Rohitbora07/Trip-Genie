"use client";

import type { ReactNode } from "react";
import { Photo } from "@/components/ui/photo";
import { Words } from "@/components/dashboard/dashboard-parts";
import type { ScenicVariant } from "@/components/ui/scenic";

/** Shared photo header for app pages. Drop the photo at `image`; the illustration shows until then. */
export function PageHero({
  eyebrow,
  title,
  sub,
  image,
  variant = "dusk",
  seed = 1,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  image: string;
  variant?: ScenicVariant;
  seed?: number;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="animate-fade-up relative overflow-hidden rounded-[2rem] bg-[var(--night)] text-[var(--cream)] shadow-2xl grain">
      <Photo src={image} variant={variant} seed={seed} kenburns />
      <div className="absolute inset-0 bg-gradient-to-r from-[#12261D]/95 via-[#12261D]/70 to-[#12261D]/30" />
      <div className="relative z-10 p-7 sm:p-10 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">{eyebrow}</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-6xl leading-[1.05]">
            <Words text={title} />
          </h1>
          {sub && (
            <p className="animate-fade-up delay-3 mt-3 text-lg text-[var(--cream)]/80 max-w-xl">
              {sub}
            </p>
          )}
          {children && <div className="animate-fade-up delay-4 mt-6">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
