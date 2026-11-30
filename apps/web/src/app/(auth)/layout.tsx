import React from "react";
import Link from "next/link";
import { Compass, Sparkles, BellRing, ThumbsUp } from "lucide-react";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { Photo } from "@/components/ui/photo";
import { BRAND, IMAGES } from "@/lib/content";

const PERKS = [
  { icon: Sparkles, text: "Build a day-by-day plan in minutes" },
  { icon: BellRing, text: "Get new options when plans change" },
  { icon: ThumbsUp, text: "Nothing changes until you say yes" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[var(--canvas)] text-[var(--ink-primary)]">
      {/* Photo panel (desktop) */}
      <aside className="relative hidden lg:flex lg:w-[52%] bg-[var(--night)] overflow-hidden grain">
        <AuthShowcase />
        <Link href="/" className="absolute top-10 left-10 xl:left-14 z-10 flex items-center gap-3 text-[var(--cream)]">
          <span className="w-10 h-10 rounded-xl glass grid place-items-center"><Compass className="w-5 h-5" /></span>
          <span className="font-serif text-xl tracking-wide">{BRAND.name}</span>
        </Link>
        <ul className="absolute top-10 right-10 xl:right-14 z-10 space-y-3 text-sm text-[var(--cream)]/90">
          {PERKS.map(({ icon: Icon, text }, n) => (
            <li key={text} style={{ animationDelay: `${0.3 + n * 0.15}s` }} className="animate-fade-up glass rounded-full pl-3 pr-5 py-2 flex items-center gap-2.5">
              <Icon className="w-4 h-4 text-[var(--gold)]" />{text}
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex-1 flex flex-col">
        {/* Photo banner (mobile) */}
        <div className="lg:hidden relative h-44 overflow-hidden bg-[var(--night)]">
          <Photo src={IMAGES.auth[0]} variant="lagoon" seed={3} kenburns />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/90 to-transparent" />
          <Link href="/" className="absolute bottom-4 left-5 flex items-center gap-2.5 text-[var(--cream)]">
            <Compass className="w-5 h-5" /><span className="font-serif text-lg">{BRAND.name}</span>
          </Link>
        </div>

        <div className="flex-1 grid place-items-center p-5 sm:p-10">
          <div className="animate-fade-up w-full max-w-md rounded-3xl bg-[var(--surface-card)] border border-[var(--border-default)] shadow-xl p-7 sm:p-9">
            {children}
          </div>
        </div>
        <p className="text-center text-xs text-[var(--ink-tertiary)] pb-6">© {new Date().getFullYear()} {BRAND.name}</p>
      </main>
    </div>
  );
}
