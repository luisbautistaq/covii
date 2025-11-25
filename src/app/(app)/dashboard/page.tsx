
"use client";

import React, { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Power } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import MonitoringPanel from "@/components/dashboard/monitoring-panel";
import StatsCard from "@/components/dashboard/stats-card";
import EmergencyButton from "@/components/dashboard/emergency-button";
import RestRecommendationDialog from "@/components/dashboard/rest-recommendation-dialog";
import FatigueAlert from "@/components/dashboard/fatigue-alert";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useUser } from "@/firebase";

export default function DashboardPage() {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [isBatterySaver, setIsBatterySaver] = useState(false);
  const [showFatigueAlert, setShowFatigueAlert] = useState(false);
  const [showRestDialog, setShowRestDialog] = useState(false);
  const [fatigueAlertCount, setFatigueAlertCount] = useState(0);

  // Stats from monitoring panel
  const [blinksPerMin, setBlinksPerMin] = useState(0);
  const [microSleeps, setMicroSleeps] = useState(0);
  const [drivingTime, setDrivingTime] = useState({ hours: 0, minutes: 0 });

  const { toast } = useToast();
  const firestore = useFirestore();
  const user = useUser();
  
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined = undefined;
    if (isMonitoring) {
      // Reset stats on start
      setBlinksPerMin(0);
      setMicroSleeps(0);
      setDrivingTime({ hours: 0, minutes: 0 });

      // Simulate driving time
      interval = setInterval(() => {
        setDrivingTime(prev => {
          const newMinutes = prev.minutes + 1;
          if (newMinutes === 60) {
            return { hours: prev.hours + 1, minutes: 0 };
          }
          return { ...prev, minutes: newMinutes };
        });
      }, 60000); // Update every minute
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


  const handleToggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    toast({
      title: `Monitoreo ${!isMonitoring ? "activado" : "desactivado"}`,
    });
  };

  const simulateFatigueEvent = async () => {
     if (!isMonitoring) return;
    handleFatigueEvent(3); // Simulate a 3s microsleep
  }

  const handleFatigueEvent = async (durationInSeconds: number) => {
    if (!firestore || !user || !isMonitoring) return;

    setFatigueAlertCount(prev => prev + 1);
    setShowFatigueAlert(true);
    setMicroSleeps(prev => prev + 1);
    
    try {
      const now = new Date();
      const eventData = {
        userId: user.uid,
        date: now.toLocaleDateString('es-ES'),
        time: now.toLocaleTimeString('es-ES'),
        duration: `${durationInSeconds}s`,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(firestore, "fatigue-events"), eventData);
      toast({
        title: "Evento de Fatiga Registrado",
        description: "El evento ha sido guardado en tu historial.",
      });
    } catch (error) {
      console.error("Error saving fatigue event: ", error);
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: "No se pudo registrar el evento de fatiga.",
      });
    }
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
    const { hours, minutes } = drivingTime;
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Tablero de Monitoreo</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="battery-saver"
              checked={isBatterySaver}
              onCheckedChange={setIsBatterySaver}
            />
            <Label htmlFor="battery-saver">Modo Ahorro de Batería</Label>
          </div>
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

      {/* For demonstration purposes */}
      <div className="rounded-lg border border-dashed p-4 text-center">
        <p className="mb-2 text-sm text-muted-foreground">Zona de simulación</p>
        <Button onClick={simulateFatigueEvent} disabled={!isMonitoring}>
          <AlertTriangle className="mr-2 h-4 w-4" />
          Simular Evento de Fatiga
        </Button>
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
