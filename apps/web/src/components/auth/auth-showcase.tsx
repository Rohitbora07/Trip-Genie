"use client";

import { useEffect, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { AUTH_SLIDES, IMAGES } from "@/lib/content";

export function AuthShowcase() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % AUTH_SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      {AUTH_SLIDES.map((s, idx) => (
        <div key={s.place} className={`absolute inset-0 transition-opacity duration-[1600ms] ${idx === i ? "opacity-100" : "opacity-0"}`}>
          <Photo src={IMAGES.auth[idx]} variant={s.variant} seed={s.seed} kenburns />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-[#12261D] via-[#12261D]/30 to-[#12261D]/40" />
      <div className="absolute bottom-0 inset-x-0 p-10 xl:p-14 text-[var(--cream)]">
        <p key={`p${i}`} className="animate-fade-up text-xs uppercase tracking-[0.25em] text-[var(--gold)]">{AUTH_SLIDES[i].place}</p>
        <p key={`l${i}`} className="animate-fade-up delay-1 mt-2 font-serif text-3xl xl:text-4xl leading-tight max-w-md">{AUTH_SLIDES[i].line}</p>
        <div className="mt-6 flex gap-2">
          {AUTH_SLIDES.map((_, idx) => (
            <span key={idx} className={`h-1 rounded-full transition-all duration-700 ${idx === i ? "w-10 bg-[var(--gold)]" : "w-4 bg-white/30"}`} />
          ))}
        </div>
      </div>
    </>
  );
}
