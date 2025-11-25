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
        const eventsData = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              // Keep original fields, but format createdAt for display if needed
              date: data.date,
              time: data.time,
              duration: data.duration,
              userId: data.userId,
              createdAt: data.createdAt // Keep the timestamp
            } as FatigueEvent
        });
        setEvents(eventsData);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Error fetching fatigue events:", err);
        setError(err);
        setLoading(false);
      }
    );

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
              {error.message.includes('firestore/permission-denied') 
               ? "No tienes permiso para ver estos eventos."
               : "No se pudieron cargar los eventos de fatiga. Es posible que el índice de la base de datos se esté creando. Por favor, inténtalo de nuevo en unos momentos."
              }
            </AlertDescription>
        </Alert>
      )}
      {!isLoading && !error && <HistoryClientPage initialEvents={events} />}
    </div>
  );
}
