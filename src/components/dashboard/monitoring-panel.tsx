"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MonitoringPanelProps {
  isMonitoring: boolean;
}

export default function MonitoringPanel({ isMonitoring }: MonitoringPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    let isCancelled = false;

    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!isCancelled) {
          setHasCameraPermission(false);
          toast({
            variant: "destructive",
            title: "Cámara no soportada",
            description: "Tu navegador no soporta el acceso a la cámara.",
          });
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (!isCancelled) {
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } else {
          // If component unmounted while getting permission, stop the stream.
          stream.getTracks().forEach(track => track.stop());
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        if (!isCancelled) {
          setHasCameraPermission(false);
          toast({
            variant: "destructive",
            title: "Acceso a la cámara denegado",
            description: "Por favor, habilita los permisos de la cámara en tu navegador.",
          });
        }
      }
    };

    if (isMonitoring) {
      setHasCameraPermission(null); // Reset state while loading
      getCameraPermission();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setHasCameraPermission(null);
    }

    return () => {
      isCancelled = true;
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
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
                    <Loader2 className="h-12 w-12 animate-spin" />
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
