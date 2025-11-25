"use client";

import type { FatigueEvent } from "@/lib/types";
import FatigueEventsTable from "./fatigue-events-table";
import FatigueSummary from "./fatigue-summary";

interface HistoryClientPageProps {
  initialEvents: FatigueEvent[];
}

export default function HistoryClientPage({ initialEvents }: HistoryClientPageProps) {
  // In a real-world app, this state would be updated with real-time data
  // from local storage or Firestore synchronization.
  const events = initialEvents;

  const aiInput = events.map(event => ({
    date: event.date,
    time: event.time,
    duration: event.duration
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <FatigueEventsTable events={events} />
      </div>
      <div>
        <FatigueSummary eventsForSummary={aiInput} />
      </div>
    </div>
  );
}
