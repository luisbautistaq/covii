"use client";

import { useEffect, useState } from 'react';
import HistoryClientPage from "@/components/history/history-client-page";
import type { FatigueEvent } from "@/lib/types";
import { useFirestore, useUser } from '@/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function HistoryPage() {
  const firestore = useFirestore();
  const user = useUser();
  const [events, setEvents] = useState<FatigueEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore || !user?.uid) {
      // If user is not logged in, we might not want to query
      // but we should stop loading if user is null (logged out)
      if (user === null) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    const eventsQuery = query(
      collection(firestore, "fatigue-events"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(eventsQuery, 
      (querySnapshot) => {
        const eventsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FatigueEvent));
        setEvents(eventsData);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching fatigue events:", err);
        setError(err);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [firestore, user]);

  const isLoading = loading || user === undefined;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Historial de Eventos</h1>
        <p className="text-muted-foreground">
          Revisa tus eventos de fatiga y obtén un resumen de tu actividad.
        </p>
      </div>
      {isLoading && (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {error && (
         <Alert variant="destructive">
            <AlertTitle>Error al cargar el historial</AlertTitle>
            <AlertDescription>
              No se pudieron cargar los eventos de fatiga. Por favor, inténtalo de nuevo más tarde.
            </AlertDescription>
        </Alert>
      )}
      {!isLoading && !error && <HistoryClientPage initialEvents={events} />}
    </div>
  );
}
