import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { DESTINATIONS, IMAGES, rupees } from "@/lib/content";

export function Destinations() {
  return (
    <section id="trips" className="py-24 bg-[var(--surface-muted)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs tracking-[0.25em] uppercase text-[var(--accent)]">Start somewhere beautiful</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl text-[var(--ink-primary)]">Popular journeys, ready to make your own</h2>
        </Reveal>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DESTINATIONS.slice(0, 6).map((d, i) => (
            <Reveal key={d.slug} delay={(i % 3) * 90}>
              <Link href={`/trips/new?destination=${encodeURIComponent(d.name)}`} className="group relative block h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-shadow duration-500">
                <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-110">
                  <Photo src={d.image ?? IMAGES.destination(d.slug)} variant={d.variant} seed={d.seed} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/90 via-[#12261D]/20 to-transparent" />
                <div className="absolute top-5 left-5 flex gap-2">
                  {d.tags.map((t) => <span key={t} className="glass rounded-full px-3 py-1 text-[11px] tracking-wide text-[var(--cream)]">{t}</span>)}
                </div>
                <span className="absolute top-5 right-5 w-10 h-10 rounded-full glass grid place-items-center text-[var(--cream)] transition-transform group-hover:rotate-45"><ArrowUpRight className="w-4 h-4" /></span>
                <div className="absolute bottom-0 p-6 text-[var(--cream)]">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--gold)]">{d.region}</p>
                  <h3 className="font-serif text-3xl mt-1">{d.name}</h3>
                  <p className="text-sm text-[var(--cream)]/75 mt-2 max-w-xs">{d.tagline}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-1.5 text-[var(--cream)]/70"><Clock className="w-3.5 h-3.5" />{d.days} days</span>
                    <span>from <b className="font-semibold">{rupees(d.fromPrice)}</b></span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
