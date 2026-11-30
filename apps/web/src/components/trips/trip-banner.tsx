import { CalendarDays, Users, MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { variantFor } from "@/components/ui/scenic";
import { imageForDestination } from "@/lib/content";
import type { Trip } from "@/types/api";

const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });

export function TripBanner({ trip, dayCount }: { trip: Trip; dayCount: number }) {
  return (
    <div className="animate-fade-up relative h-56 sm:h-64 rounded-3xl overflow-hidden shadow-lg bg-[var(--night)] grain">
      <Photo src={imageForDestination(trip.destination)} variant={variantFor(trip.destination)} seed={trip.destination.length} kenburns />
      <div className="absolute inset-0 bg-gradient-to-t from-[#12261D]/90 via-[#12261D]/25 to-transparent" />
      <div className="absolute bottom-0 p-6 sm:p-8 text-[var(--cream)] w-full">
        <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[var(--gold)]"><MapPin className="w-3.5 h-3.5" />{trip.destination}</p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-1">{trip.title}</h1>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="glass rounded-full px-3 py-1.5 inline-flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" />{fmt(trip.startDate)} – {fmt(trip.endDate)}{dayCount ? ` · ${dayCount} days` : ""}</span>
          <span className="glass rounded-full px-3 py-1.5 inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{trip.travelerCount} {trip.travelerCount === 1 ? "traveler" : "travelers"}</span>
        </div>
      </div>
    </div>
  );
}
