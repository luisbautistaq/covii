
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
    // Only proceed if we have a stable user and firestore instance.
    if (!firestore || !user) {
        // If the user is explicitly null (logged out), stop loading.
        if (user === null) {
            setLoading(false);
        }
        return;
    }

    setLoading(true);

    const eventsQuery = query(
      collection(firestore, "driving-sessions"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(eventsQuery, 
      (querySnapshot) => {
        const eventsData = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              date: data.date,
              time: data.time,
              totalDrivingTime: data.totalDrivingTime,
              totalMicrosleeps: data.totalMicrosleeps,
              userId: data.userId,
              createdAt: data.createdAt,
              blinksPerMin: data.blinksPerMin,
            } as FatigueEvent
        });
        setEvents(eventsData);
        setError(null);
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
  }, [firestore, user]); // Depend only on firestore and user

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Historial de Sesiones</h1>
        <p className="text-muted-foreground">
          Revisa tus sesiones de conducción y obtén un resumen de tu actividad.
        </p>
      </div>
      {loading && (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {error && !loading && (
         <Alert variant="destructive">
            <AlertTitle>Error al cargar el historial</AlertTitle>
            <AlertDescription>
              {error.message.includes('firestore/permission-denied') 
               ? "No tienes permiso para ver estos eventos."
               : "No se pudieron cargar las sesiones. Es posible que el índice de la base de datos se esté creando. Por favor, inténtalo de nuevo en unos momentos."
              }
            </AlertDescription>
        </Alert>
      )}
      {!loading && !error && <HistoryClientPage initialEvents={events} />}
    </div>
  );
}

