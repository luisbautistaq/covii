import HistoryClientPage from "@/components/history/history-client-page";
import { mockFatigueEvents } from "@/lib/data";
import type { FatigueEvent } from "@/lib/types";

// This simulates fetching data from a database or local storage
async function getFatigueEvents(): Promise<FatigueEvent[]> {
  // In a real app, this would be an API call to Firestore
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockFatigueEvents);
    }, 500);
  });
}

export default async function HistoryPage() {
  const events = await getFatigueEvents();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Historial de Eventos</h1>
        <p className="text-muted-foreground">
          Revisa tus eventos de fatiga y obtén un resumen de tu actividad.
        </p>
      </div>
      <HistoryClientPage initialEvents={events} />
    </div>
  );
}
