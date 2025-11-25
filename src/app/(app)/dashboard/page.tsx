
"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Power } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import MonitoringPanel from "@/components/dashboard/monitoring-panel";
import StatsCard from "@/components/dashboard/stats-card";
import EmergencyButton from "@/components/dashboard/emergency-button";
import RestRecommendationDialog from "@/components/dashboard/rest-recommendation-dialog";
import FatigueAlert from "@/components/dashboard/fatigue-alert";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useUser } from "@/firebase";

export default function DashboardPage() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isBatterySaver, setIsBatterySaver] = useState(false);
  const [showFatigueAlert, setShowFatigueAlert] = useState(false);
  const [showRestDialog, setShowRestDialog] = useState(false);
  const [fatigueAlertCount, setFatigueAlertCount] = useState(0);

  // Stats from monitoring panel
  const [blinksPerMin, setBlinksPerMin] = useState(0);
  const [microSleeps, setMicroSleeps] = useState(0);
  const [drivingTime, setDrivingTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  const { toast } = useToast();
  const firestore = useFirestore();
  const user = useUser();
  
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined = undefined;
    if (isMonitoring) {
      // Reset stats on start
      setBlinksPerMin(0);
      setMicroSleeps(0);
      setDrivingTime({ hours: 0, minutes: 0, seconds: 0 });

      // Simulate driving time
      interval = setInterval(() => {
        setDrivingTime(prev => {
          let { hours, minutes, seconds } = prev;
          seconds++;
          if (seconds === 60) {
            seconds = 0;
            minutes++;
          }
          if (minutes === 60) {
            minutes = 0;
            hours++;
          }
          return { hours, minutes, seconds };
        });
      }, 1000); // Update every second
    } else {
       if (interval) {
        clearInterval(interval);
      }
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isMonitoring]);

  const saveDrivingSession = async () => {
    if (!firestore || !user || (microSleeps === 0 && drivingTime.seconds < 1)) return;

    try {
      const now = new Date();
      const sessionData = {
        userId: user.uid,
        date: now.toLocaleDateString('es-ES'),
        time: now.toLocaleTimeString('es-ES'),
        totalMicrosleeps: microSleeps,
        totalDrivingTime: formatDrivingTime(),
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(firestore, "driving-sessions"), sessionData);
      toast({
        title: "Sesión de Conducción Guardada",
        description: "El resumen de tu sesión ha sido guardado en el historial.",
      });
    } catch (error) {
      console.error("Error saving driving session: ", error);
      toast({
        variant: "destructive",
        title: "Error al guardar sesión",
        description: "No se pudo registrar la sesión de conducción.",
      });
    }
  };


  const handleToggleMonitoring = () => {
    // If monitoring is currently ON, we are about to turn it OFF.
    if (isMonitoring) {
      saveDrivingSession();
    }
    
    setIsMonitoring(!isMonitoring);
    toast({
      title: `Monitoreo ${!isMonitoring ? "activado" : "desactivado"}`,
    });
  };

  const handleFatigueEvent = (durationInSeconds: number) => {
    if (!isMonitoring) return;

    setFatigueAlertCount(prev => prev + 1);
    setShowFatigueAlert(true);
    setMicroSleeps(prev => prev + 1);
  };

  const onAlertDismiss = () => {
    setShowFatigueAlert(false);
    // Suggest rest after 2 alerts
    if ((fatigueAlertCount + 1) > 2) {
      setShowRestDialog(true);
      setFatigueAlertCount(0); // Reset count after suggestion
    }
  };
  
  const formatDrivingTime = () => {
    const { hours, minutes, seconds } = drivingTime;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Tablero de Monitoreo</h1>
        <div className="flex items-center gap-4">
          <Button
            variant={isMonitoring ? "destructive" : "default"}
            onClick={handleToggleMonitoring}
          >
            <Power className="mr-2 h-4 w-4" />
            {isMonitoring ? "Detener Monitoreo" : "Iniciar Monitoreo"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonitoringPanel 
            isMonitoring={isMonitoring} 
            isBatterySaver={isBatterySaver}
            onBlinksChange={setBlinksPerMin}
            onFatigueEvent={handleFatigueEvent}
          />
        </div>
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2">
            <StatsCard label="Parpadeos/min" value={isMonitoring ? blinksPerMin : "—"} />
            <StatsCard label="Microsueños" value={isMonitoring ? microSleeps : "—"} />
          </div>
          <StatsCard label="Tiempo de Conducción" value={isMonitoring ? formatDrivingTime() : "—"} />
          <EmergencyButton />
        </div>
      </div>

      <FatigueAlert
        show={showFatigueAlert}
        onDismiss={onAlertDismiss}
      />
      <RestRecommendationDialog
        open={showRestDialog}
        onOpenChange={setShowRestDialog}
        fatigueAlertCount={fatigueAlertCount}
      />
    </div>
  );
}
