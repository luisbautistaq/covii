"use client";

import { useMemo } from 'react';
import HistoryClientPage from "@/components/history/history-client-page";
import type { FatigueEvent } from "@/lib/types";
import { useFirestore, useUser } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { useCollection } from 'react-firebase-hooks/firestore';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function HistoryPage() {
  const firestore = useFirestore();
  const user = useUser();

  const eventsQuery = useMemo(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, "fatigue-events"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user?.uid]);

  const [value, loading, error] = useCollection(eventsQuery);

  const events: FatigueEvent[] = useMemo(() => 
    value ? value.docs.map(doc => ({ id: doc.id, ...doc.data() } as FatigueEvent)) : [],
    [value]
  );
  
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
