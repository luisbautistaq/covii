"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

interface MonitoringPanelProps {
  isMonitoring: boolean;
}

export default function MonitoringPanel({ isMonitoring }: MonitoringPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Acceso a la cámara denegado",
          description: "Por favor, habilita los permisos de la cámara en tu navegador.",
        });
      }
    };

    if (isMonitoring) {
      getCameraPermission();
    } else {
      // Stop the camera stream when monitoring is turned off
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setHasCameraPermission(null);
    }
    
    // Cleanup function to stop tracks when component unmounts or isMonitoring becomes false
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [isMonitoring, toast]);

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-muted-foreground" />
          <CardTitle>Monitoreo Facial</CardTitle>
        </div>
        <Badge variant={isMonitoring ? "default" : "secondary"} className={isMonitoring ? "bg-green-500 text-white" : ""}>
          {isMonitoring ? "Activo" : "Inactivo"}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="aspect-video w-full overflow-hidden rounded-md bg-muted">
          {isMonitoring ? (
            <div className="relative h-full w-full">
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-white">
                    <Camera className="h-16 w-16 text-destructive" />
                    <p className="font-semibold">Acceso a la cámara denegado</p>
                    <p className="text-sm text-center">Por favor, habilita los permisos en tu navegador.</p>
                </div>
              )}
               {hasCameraPermission === null && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Camera className="h-16 w-16" />
                    <p>Iniciando cámara...</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <Camera className="h-16 w-16" />
              <p>El monitoreo está desactivado.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
