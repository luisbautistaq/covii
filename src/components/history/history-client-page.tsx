"use client";

import type { FatigueEvent } from "@/lib/types";
import FatigueEventsTable from "./fatigue-events-table";

interface HistoryClientPageProps {
  initialEvents: FatigueEvent[];
}

export default function HistoryClientPage({ initialEvents }: HistoryClientPageProps) {
  const events = initialEvents;

  return (
    <div className="w-full">
      <FatigueEventsTable events={events} />
    </div>
  );
}
