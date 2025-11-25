"use client";

import React, { useState } from "react";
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
  const [fatigueAlertCount, setFatigueAlertCount] = useState(3); // Start with 3 to trigger AI
  
  const { toast } = useToast();
  const firestore = useFirestore();
  const user = useUser();

  const handleToggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    toast({
      title: `Monitoreo ${!isMonitoring ? "activado" : "desactivado"}`,
    });
  };

  const simulateFatigueEvent = async () => {
    if (!firestore || !user) return;

    setFatigueAlertCount(prev => prev + 1);
    setShowFatigueAlert(true);
    
    try {
      const now = new Date();
      const eventData = {
        userId: user.uid,
        date: now.toLocaleDateString('es-ES'),
        time: now.toLocaleTimeString('es-ES'),
        duration: `${Math.floor(Math.random() * 4) + 2}s`,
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
    if (fatigueAlertCount > 3) {
      setShowRestDialog(true);
    }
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
          <MonitoringPanel isMonitoring={isMonitoring} />
        </div>
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2">
            <StatsCard label="Parpadeos/min" value={isMonitoring ? "22" : "—"} />
            <StatsCard label="Microsueños" value={isMonitoring ? "1" : "—"} />
          </div>
          <StatsCard label="Tiempo de Conducción" value={isMonitoring ? "2h 34m" : "—"} />
          <EmergencyButton />
        </div>
      </div>

      {/* For demonstration purposes */}
      <div className="rounded-lg border border-dashed p-4 text-center">
        <p className="mb-2 text-sm text-muted-foreground">Zona de simulación</p>
        <Button onClick={simulateFatigueEvent}>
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
