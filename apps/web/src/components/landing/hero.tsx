import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Users, CloudRain, CheckCircle2 } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { DESTINATIONS, HERO_STATS, IMAGES } from "@/lib/content";

export function Hero() {
  const ticker = [...DESTINATIONS, ...DESTINATIONS];
  return (
    <section className="relative isolate overflow-hidden bg-[var(--night)] text-[var(--cream)] grain">
      <Photo src={IMAGES.hero} variant="dusk" seed={1} kenburns />
      <div className="absolute inset-0 bg-gradient-to-b from-[#12261D]/70 via-transparent to-[#12261D]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-10 lg:pt-28">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="animate-fade-up inline-flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[var(--gold)]">
              <span className="h-px w-8 bg-[var(--gold)]" /> Plan · Travel · Recover
            </p>
            <h1 className="animate-fade-up delay-1 mt-5 font-serif text-5xl sm:text-6xl xl:text-7xl leading-[1.05] tracking-tight">
              Wander far.<br />
              <span className="italic text-[var(--gold)]">We&rsquo;ll handle the detours.</span>
            </h1>
            <p className="animate-fade-up delay-2 mt-6 max-w-xl text-lg text-[var(--cream)]/80 leading-relaxed">
              From mountain passes to Kerala backwaters, build a day-by-day itinerary in minutes. When a flight slips or the rain rolls in, get fresh options for the rest of your trip and approve the one you like.
            </p>

            {/* Trip search bar */}
            <form action="/trips/new" className="animate-fade-up delay-3 mt-9 glass rounded-2xl p-2 grid sm:grid-cols-[1.4fr_1fr_1fr_auto] gap-2 max-w-3xl">
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                <MapPin className="w-4 h-4 text-[var(--gold)]" />
                <input name="destination" placeholder="Where to?" className="bg-transparent outline-none w-full placeholder:text-[var(--cream)]/50 text-sm" />
              </label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                <CalendarDays className="w-4 h-4 text-[var(--gold)]" />
                <input name="start" type="date" className="bg-transparent outline-none w-full text-sm [color-scheme:dark]" />
              </label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                <Users className="w-4 h-4 text-[var(--gold)]" />
                <input name="travelers" type="number" min={1} defaultValue={2} className="bg-transparent outline-none w-full text-sm" />
              </label>
              <button className="group inline-flex items-center justify-center gap-2 btn-sheen rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-6 py-3 text-sm font-medium text-white transition-all active:scale-[0.98]">
                Plan trip <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            <dl className="animate-fade-up delay-4 mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <dt className="font-serif text-3xl text-[var(--cream)]">{s.value}</dt>
                  <dd className="text-xs text-[var(--cream)]/60 max-w-[10rem]">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Floating recovery card */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="animate-float glass rounded-3xl p-6 shadow-2xl max-w-sm ml-auto">
              <div className="flex items-center gap-3 text-sm">
                <span className="w-9 h-9 rounded-full bg-[var(--accent)]/90 grid place-items-center"><CloudRain className="w-4 h-4 text-white" /></span>
                <div>
                  <p className="font-medium">Heavy monsoon rain on Day 2</p>
                  <p className="text-xs text-[var(--cream)]/60">3 new plans ready</p>
                </div>
              </div>
              <div className="mt-5 space-y-2.5 text-sm">
                {["Keep outdoor stops, shift later", "Swap to indoor museums", "Relax the day, protect dinner"].map((o, i) => (
                  <div key={o} className={`flex items-center gap-3 rounded-xl px-4 py-3 border ${i === 1 ? "border-[var(--gold)]/60 bg-white/10" : "border-white/10 bg-white/[0.04]"}`}>
                    {i === 1 ? <CheckCircle2 className="w-4 h-4 text-[var(--gold)]" /> : <span className="w-4 h-4 rounded-full border border-white/30" />}
                    {o}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Destination ticker */}
      <div className="relative z-10 border-t border-white/10 bg-black/20 overflow-hidden py-4">
        <div className="flex w-max animate-marquee gap-12 text-sm tracking-[0.2em] uppercase text-[var(--cream)]/60">
          {ticker.map((d, i) => (
            <span key={`${d.slug}-${i}`} className="flex items-center gap-12">{d.name}<span className="text-[var(--gold)]">✦</span></span>
          ))}
        </div>
      </div>
    </section>
  );
}
