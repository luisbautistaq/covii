"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  FaceLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

interface MonitoringPanelProps {
  isMonitoring: boolean;
}

export default function MonitoringPanel({ isMonitoring }: MonitoringPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const faceLandmarker = useRef<FaceLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const { toast } = useToast();

  const predictWebcam = useCallback(() => {
    if (
      !faceLandmarker.current ||
      !videoRef.current ||
      !canvasRef.current ||
      videoRef.current.paused ||
      videoRef.current.ended
    ) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext("2d");

    if (!canvasCtx) {
      animationFrameId.current = requestAnimationFrame(predictWebcam);
      return;
    }

    if (video.videoWidth > 0 && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
    }
    
    const startTimeMs = performance.now();
    const results = faceLandmarker.current.detectForVideo(video, startTimeMs);

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.faceLandmarks) {
      const drawingUtils = new DrawingUtils(canvasCtx);
      for (const landmarks of results.faceLandmarks) {
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_TESSELATION,
          { color: "#C0C0C070", lineWidth: 1 }
        );
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,
          { color: "var(--color-primary)", lineWidth: 2 }
        );
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW,
          { color: "var(--color-primary)", lineWidth: 2 }
        );
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,
          { color: "var(--color-accent)", lineWidth: 2 }
        );
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW,
          { color: "var(--color-accent)", lineWidth: 2 }
        );
        drawingUtils.drawConnectors(
          landmarks,
          FaceLandmarker.FACE_LANDMARKS_FACE_OVAL,
          { color: "#E0E0E0", lineWidth: 2 }
        );
      }
    }
    canvasCtx.restore();

    animationFrameId.current = requestAnimationFrame(predictWebcam);
  }, []);

  const createFaceLandmarker = useCallback(async () => {
    try {
      setIsModelLoading(true);
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      const landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
          delegate: "GPU",
        },
        outputFaceBlendshapes: true,
        runningMode: "VIDEO",
        numFaces: 1,
      });
      faceLandmarker.current = landmarker;
      setIsModelLoading(false);
    } catch (error) {
      console.error("Error creating FaceLandmarker: ", error);
      setIsModelLoading(false);
      toast({
        variant: "destructive",
        title: "Error de inicialización",
        description: "No se pudo cargar el modelo de detección facial.",
      });
    }
  }, [toast]);
  
  useEffect(() => {
    createFaceLandmarker();
  }, [createFaceLandmarker]);

  useEffect(() => {
    const enableCameraAndStartPrediction = async () => {
      if (!navigator.mediaDevices?.getUserMedia || !isMonitoring || faceLandmarker.current === null) {
        return;
      }
      
      setHasCameraPermission(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 } } });
        streamRef.current = stream;
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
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

    const stopPredictionAndCamera = () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (canvasRef.current) {
        const canvasCtx = canvasRef.current.getContext("2d");
        canvasCtx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    };
    
    if (isMonitoring && !isModelLoading) {
      enableCameraAndStartPrediction();
    } else {
      stopPredictionAndCamera();
      if (!isMonitoring) {
        setHasCameraPermission(null);
      }
    }

    return () => {
      stopPredictionAndCamera();
    };
  }, [isMonitoring, isModelLoading, toast]);
  
  useEffect(() => {
    const video = videoRef.current;
    if (isMonitoring && video) {
      const handlePlay = () => {
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        animationFrameId.current = requestAnimationFrame(predictWebcam);
      };
      
      video.addEventListener('playing', handlePlay);

      return () => video.removeEventListener('playing', handlePlay);
    }
  }, [isMonitoring, predictWebcam]);
  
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
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
              {isModelLoading && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground bg-black/50">
                    <Loader2 className="h-12 w-12 animate-spin text-white" />
                    <p className="text-white">Cargando modelo de IA...</p>
                </div>
              )}
              {hasCameraPermission === false && !isModelLoading &&(
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-white">
                    <Camera className="h-16 w-16 text-destructive" />
                    <p className="font-semibold">Acceso a la cámara denegado</p>
                    <p className="text-sm text-center">Por favor, habilita los permisos en tu navegador.</p>
                </div>
              )}
               {hasCameraPermission === null && !isModelLoading && (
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
