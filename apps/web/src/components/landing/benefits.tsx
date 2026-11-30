import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { IMAGES } from "@/lib/content";

const ROWS = [
  { n: "01", title: "Tell us where you’re going", body: "Pick a destination and dates. In a minute or two you get a full day-by-day plan with places, timings and meals.", src: IMAGES.features.plan, variant: "alpine", seed: 2 },
  { n: "02", title: "We keep an eye on your plans", body: "If a flight is late, it rains, or somewhere closes, tell us what happened and we’ll work out how the rest of your day should look.", src: IMAGES.features.alerts, variant: "dusk", seed: 1 },
  { n: "03", title: "You choose the fix", body: "Compare a few options side by side, see exactly what moves or gets swapped, and approve the one you like. You can always go back.", src: IMAGES.features.approve, variant: "coast", seed: 4 },
] as const;

export function Benefits() {
  return (
    <section id="features" className="py-24 bg-[var(--surface)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.25em] uppercase text-[var(--accent)]">Simple by design</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Travel that bends instead of breaks</h2>
        </Reveal>
        {ROWS.map((r, i) => (
          <div key={r.n} className={`grid md:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <Reveal>
              <div className="relative h-80 sm:h-96 rounded-[2rem] overflow-hidden shadow-xl group">
                <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105"><Photo src={r.src} variant={r.variant} seed={r.seed} /></div>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <span className="font-serif text-6xl text-[var(--accent)]/30">{r.n}</span>
              <h3 className="font-serif text-3xl sm:text-4xl mt-2">{r.title}</h3>
              <p className="mt-4 text-lg text-[var(--ink-secondary)] leading-relaxed max-w-md">{r.body}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
