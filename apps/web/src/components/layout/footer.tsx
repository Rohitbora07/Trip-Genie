import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { DESTINATIONS } from "@/lib/content";

export function Footer() {
  return (
    <footer className="mt-24">
      {/* Closing call-to-action over a photo */}
      <div className="relative overflow-hidden bg-[var(--night)] text-[var(--cream)] grain">
        <Photo src="/images/dashboard/footer-cta.jpg" variant="dusk" seed={7} kenburns />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--canvas)] via-[#12261D]/65 to-[#12261D]" />
        <Reveal className="relative z-10 max-w-4xl mx-auto px-6 pt-40 pb-24 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Chalo, let’s go</p>
          <h2 className="mt-4 font-serif text-4xl sm:text-6xl leading-tight">
            Your next trip is one<br />
            <span className="italic text-[var(--gold)]">search away.</span>
          </h2>
          <Link
            href="/trips/new"
            className="btn-sheen group mt-9 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-8 py-4 font-medium text-white transition-all active:scale-95"
          >
            Plan a new trip <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </Link>
        </Reveal>
      </div>

      <div className="relative overflow-hidden bg-[#0D1C15] text-[var(--cream)]/70">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div className="space-y-4">
            <p className="flex items-center gap-2.5 font-serif text-xl text-[var(--cream)]">
              <Compass className="w-5 h-5 text-[var(--gold)]" />
              Trip Genie
            </p>
            <p className="leading-relaxed max-w-xs">
              Plans for every kind of journey across India and beyond, from weekend escapes to mountain road trips. When something changes, we rework the plan with you.
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] mb-4">Popular places</p>
            <ul className="space-y-2.5">
              {DESTINATIONS.slice(0, 6).map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/trips/new?destination=${encodeURIComponent(d.name)}`}
                    className="inline-block hover:text-white hover:translate-x-1 transition-all"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] mb-4">Your account</p>
            <ul className="space-y-2.5">
              {[
                ["My trips", "/dashboard"],
                ["Plan a trip", "/trips/new"],
                ["Saved places", "/saved-places"],
                ["Activity", "/activity"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link href={h} className="inline-block hover:text-white hover:translate-x-1 transition-all">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] mb-4">Our promise</p>
            <ul className="space-y-2.5">
              <li>You approve every change</li>
              <li>Costs shown in ₹ first</li>
              <li>Veg, Jain and accessibility-friendly plans</li>
            </ul>
          </div>
        </div>
        <p
          aria-hidden
          className="select-none text-center font-serif leading-none text-[16vw] text-transparent [-webkit-text-stroke:1px_rgba(246,238,220,.12)] mt-6 -mb-[2.2vw]"
        >
          TRIP GENIE
        </p>
        <div className="relative border-t border-white/10 py-5 text-center text-xs text-[var(--cream)]/50">
          © {new Date().getFullYear()} Trip Genie. Plans that adapt when things change.
        </div>
      </div>
    </footer>
  );
}
