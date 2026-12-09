"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import {
  TripHero,
  StatsRow,
  DayHeader,
  TripSidebar,
  EmptyPlan,
} from "@/components/trips/trip-page-parts";
import { DaySelector } from "@/features/itinerary/components/day-selector";
import { ActivityList } from "@/features/itinerary/components/activity-list";
import { PlaceLookupDrawer } from "@/features/itinerary/components/place-lookup-drawer";
import { FloatingActionBar } from "@/features/itinerary/components/floating-action-bar";
import { ItineraryRouteMap } from "@/features/itinerary/components/itinerary-route-map";
import { TimelineSkeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import type { Trip, ItineraryDay, Activity, Place } from "@/types/api";

interface TripTimelineViewProps {
  tripId: string;
}

export function TripTimelineView({ tripId }: TripTimelineViewProps) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const [selectedDayId, setSelectedDayId] = useState<string>("");
  const [selectedVersion, setSelectedVersion] = useState<string>("v1");
  const [isPlaceDrawerOpen, setIsPlaceDrawerOpen] = useState(false);
  const [showRouteMap, setShowRouteMap] = useState(true);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [generateTrigger, setGenerateTrigger] = useState(0);

  const loadTripData = React.useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setIsLoading(true);
      setLoadError(null);
      try {
        const data = await api.trips.getById(tripId);
        if (data) {
          setTrip(data);
          const currentItin =
            data.itineraries?.find((it) => it.isCurrent) || data.itineraries?.[0];
          if (currentItin) {
            setSelectedVersion(`v${currentItin.version}`);
          }
          if (currentItin?.days && currentItin.days.length > 0) {
            setDays(currentItin.days);
            setSelectedDayId((prev) =>
              currentItin.days?.some((d) => d.id === prev) ? prev : currentItin.days![0].id
            );
          } else {
            setDays([]);
          }
        }
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.message : "Unable to load trip itinerary from backend.";
        setLoadError(msg);
      } finally {
        if (showSpinner) setIsLoading(false);
      }
    },
    [tripId]
  );

  // Fetch real trip details from API
  useEffect(() => {
    void loadTripData(true);
  }, [loadTripData]);

  if (isLoading) {
    return <TimelineSkeleton />;
  }

  if (loadError && !trip) {
    return (
      <div className="p-8 rounded-2xl border border-[var(--status-disrupted-border)] bg-[var(--status-disrupted-bg)]/40 text-center space-y-4">
        <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--surface)] border border-[var(--status-disrupted-border)] flex items-center justify-center text-[var(--status-disrupted-text)]">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
            Could not load this trip
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] max-w-md mx-auto">{loadError}</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to my trips</span>
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void loadTripData(true)}
            className="gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }

  const currentDay = days.find((d) => d.id === selectedDayId) || days[0];

  const handleAddPlaceToDay = async (place: Place) => {
    if (!currentDay) return;

    const newActivityPayload: Partial<Activity> = {
      title: place.name,
      description: place.address || "Venue added from place lookup.",
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      durationMinutes: 90,
      sortOrder: currentDay.activities?.length || 0,
      estimatedCost: 0,
      currency: trip?.currency || "INR",
      status: "PLANNED",
    };

    // Optimistic local add
    const tempActivity: Activity = {
      id: `act-${Date.now()}`,
      itineraryDayId: currentDay.id,
      title: place.name,
      description: place.address || "Venue added from place lookup.",
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      durationMinutes: 90,
      sortOrder: currentDay.activities?.length || 0,
      estimatedCost: 0,
      currency: trip?.currency || "INR",
      status: "PLANNED",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      place,
    };

    const updatedDays = days.map((d) => {
      if (d.id === currentDay.id) {
        return {
          ...d,
          activities: [...(d.activities || []), tempActivity],
        };
      }
      return d;
    });
    setDays(updatedDays);

    try {
      await api.itineraries.createActivity(currentDay.id, newActivityPayload);
      void loadTripData(false);
    } catch (err) {
      console.error("Failed to persist activity to backend:", err);
    }
  };

  const handleActivitiesChange = (updatedActivities: Activity[]) => {
    if (!currentDay) return;
    const updatedDays = days.map((d) => {
      if (d.id === currentDay.id) {
        return { ...d, activities: updatedActivities };
      }
      return d;
    });
    setDays(updatedDays);
  };

  const currentDayIdx = currentDay ? days.findIndex((d) => d.id === currentDay.id) : 0;

  return (
    <div className="space-y-8">
      {trip && (
        <TripHero
          trip={trip}
          tripId={tripId}
          version={selectedVersion}
          showMap={showRouteMap}
          onToggleMap={() => setShowRouteMap(!showRouteMap)}
          onOpenPlaces={() => setIsPlaceDrawerOpen(true)}
        />
      )}
      {loadError && (
        <div className="p-3.5 rounded-xl bg-[var(--status-disrupted-bg)]/50 border border-[var(--status-disrupted-border)] flex items-center justify-between text-xs text-[var(--status-disrupted-text)]">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadTripData(false)}
            className="font-mono underline hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      {trip && days.length > 0 && <StatsRow trip={trip} days={days} />}

      <div
        className={`grid gap-8 items-start ${
          days.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_20rem]" : ""
        }`}
      >
        <div className="space-y-8 min-w-0">
          {showRouteMap && currentDay && (
            <Reveal>
              <div className="rounded-3xl overflow-hidden border border-[var(--border-default)] shadow-lg bg-[var(--surface-card)]">
                <div className="px-6 py-4 flex items-center justify-between border-b border-[var(--border-default)]">
                  <p className="font-serif text-xl">Your route for Day {currentDay.dayNumber}</p>
                  <span className="text-xs text-[var(--ink-tertiary)]">
                    Tap a stop to highlight it
                  </span>
                </div>
                <ItineraryRouteMap
                  day={currentDay}
                  destination={trip?.destination}
                  selectedActivityId={selectedActivityId}
                  onSelectActivity={(actId) => setSelectedActivityId(actId)}
                />
              </div>
            </Reveal>
          )}

          {days.length > 0 ? (
            <div className="rounded-3xl border border-[var(--border-default)] bg-[var(--surface-card)] shadow-lg overflow-hidden">
              <DaySelector
                days={days}
                selectedDayId={selectedDayId}
                onSelectDay={(dayId) => {
                  setSelectedDayId(dayId);
                  setSelectedActivityId(null);
                }}
                onAddDay={() => {
                  const nextDayNumber = days.length + 1;
                  const currentItinId =
                    trip?.itineraries?.find((it) => it.isCurrent)?.id ||
                    trip?.itineraries?.[0]?.id ||
                    "pending";
                  const newDay: ItineraryDay = {
                    id: `day-${nextDayNumber}`,
                    itineraryId: currentItinId,
                    dayNumber: nextDayNumber,
                    title: `Day ${nextDayNumber} Exploration`,
                    activities: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  };
                  setDays([...days, newDay]);
                  setSelectedDayId(newDay.id);
                }}
              />
              {currentDay && (
                <DayHeader
                  day={currentDay}
                  index={Math.max(0, currentDayIdx)}
                  total={days.length}
                  currency={trip?.currency || "INR"}
                  onPrev={() => {
                    if (currentDayIdx > 0) setSelectedDayId(days[currentDayIdx - 1].id);
                  }}
                  onNext={() => {
                    if (currentDayIdx >= 0 && currentDayIdx < days.length - 1) {
                      setSelectedDayId(days[currentDayIdx + 1].id);
                    }
                  }}
                />
              )}
              <div className="p-6 sm:p-8">
                <ActivityList
                  key={currentDay?.id}
                  dayId={currentDay?.id || "day-1"}
                  initialActivities={currentDay?.activities || []}
                  onOpenPlaceLookup={() => setIsPlaceDrawerOpen(true)}
                  onActivitiesChange={handleActivitiesChange}
                />
              </div>
            </div>
          ) : (
            <EmptyPlan onGenerate={() => setGenerateTrigger((c) => c + 1)} />
          )}
        </div>
        {trip && days.length > 0 && <TripSidebar trip={trip} tripId={tripId} days={days} />}
      </div>

      {/* Place Lookup Drawer */}
      <PlaceLookupDrawer
        isOpen={isPlaceDrawerOpen}
        onClose={() => setIsPlaceDrawerOpen(false)}
        onAddPlaceToDay={handleAddPlaceToDay}
        dayTitle={currentDay?.title || `Day ${currentDay?.dayNumber}`}
        destination={trip?.destination}
      />

      {/* Docked AI Floating Action Bar */}
      <FloatingActionBar
        tripId={tripId}
        itineraries={trip?.itineraries || []}
        triggerGenerationCount={generateTrigger}
        onVersionChanged={(v) => {
          if (v) setSelectedVersion(v);
        }}
        onItineraryGenerated={() => void loadTripData(false)}
      />
    </div>
  );
}
