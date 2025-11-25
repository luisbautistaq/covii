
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
  FaceLandmarkerResult,
  NormalizedLandmark,
} from "@mediapipe/tasks-vision";

// --- Constants for EAR calculation and blink detection ---
const EYE_ASPECT_RATIO_THRESHOLD = 0.25;
const EYE_ASPECT_RATIO_CONSEC_FRAMES = 2;
const MICROSLEEP_THRESHOLD_SECONDS = 2;

// Correct indices for landmarks of the eyes based on MediaPipe documentation
// https://developers.google.com/mediapipe/solutions/vision/face_landmarker/index#face_landmarks
const LEFT_EYE_INDICES = {
  p1: 362, p2: 385, p3: 387, p4: 263, p5: 373, p6: 380,
};
const RIGHT_EYE_INDICES = {
  p1: 33, p2: 160, p3: 158, p4: 133, p5: 153, p6: 144,
};


// Function to calculate the euclidean distance between two points
const euclideanDistance = (p1: NormalizedLandmark, p2: NormalizedLandmark) => {
  if (!p1 || !p2) return 0;
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
};

// Function to calculate the Eye Aspect Ratio (EAR)
const getEAR = (landmarks: NormalizedLandmark[], eyeIndices: {p1: number, p2: number, p3: number, p4: number, p5: number, p6: number}) => {
    // vertical distances
    const v1 = euclideanDistance(landmarks[eyeIndices.p2], landmarks[eyeIndices.p6]);
    const v2 = euclideanDistance(landmarks[eyeIndices.p3], landmarks[eyeIndices.p5]);
    // horizontal distance
    const h = euclideanDistance(landmarks[eyeIndices.p1], landmarks[eyeIndices.p4]);

    if (h === 0) return 0;
    
    return (v1 + v2) / (2 * h);
};

interface MonitoringPanelProps {
  isMonitoring: boolean;
  isBatterySaver: boolean;
  onBlinksChange: (blinks: number) => void;
  onFatigueEvent: (durationInSeconds: number) => void;
}

export default function MonitoringPanel({ isMonitoring, isBatterySaver, onBlinksChange, onFatigueEvent }: MonitoringPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const faceLandmarker = useRef<FaceLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const { toast } = useToast();

  // Blink and microsleep detection state
  const blinkCounter = useRef(0);
  const frameCounter = useRef(0);
  const eyeClosedStartTime = useRef<number | null>(null);
  const lastBlinkResetTime = useRef(performance.now());
  
  const propsRef = useRef({ onBlinksChange, onFatigueEvent, isBatterySaver });
  useEffect(() => {
    propsRef.current = { onBlinksChange, onFatigueEvent, isBatterySaver };
  }, [onBlinksChange, onFatigueEvent, isBatterySaver]);


  const predictWebcam = useCallback(() => {
    if (!faceLandmarker.current || !videoRef.current || !canvasRef.current || videoRef.current.paused || videoRef.current.ended) {
      animationFrameId.current = requestAnimationFrame(predictWebcam);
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
    const results: FaceLandmarkerResult = faceLandmarker.current.detectForVideo(video, startTimeMs);
  
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  
    if (results.faceLandmarks && results.faceLandmarks.length > 0) {
      const landmarks = results.faceLandmarks[0];
      
      if (!propsRef.current.isBatterySaver) {
        const drawingUtils = new DrawingUtils(canvasCtx);
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_TESSELATION, { color: "#C0C0C070", lineWidth: 1 });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, { color: "var(--primary)", lineWidth: 2 });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, { color: "var(--accent)", lineWidth: 2 });
      }
      
      const leftEar = getEAR(landmarks, LEFT_EYE_INDICES);
      const rightEar = getEAR(landmarks, RIGHT_EYE_INDICES);
      const avgEar = (leftEar + rightEar) / 2.0;

      if (avgEar < EYE_ASPECT_RATIO_THRESHOLD) {
        frameCounter.current++;
        if (eyeClosedStartTime.current === null) {
          eyeClosedStartTime.current = performance.now();
        }
      } else {
        if (frameCounter.current > EYE_ASPECT_RATIO_CONSEC_FRAMES) {
          blinkCounter.current++;
        }
        frameCounter.current = 0;
        eyeClosedStartTime.current = null;
      }
  
      if (eyeClosedStartTime.current !== null) {
        const eyeClosedDuration = (performance.now() - eyeClosedStartTime.current) / 1000;
        if (eyeClosedDuration > MICROSLEEP_THRESHOLD_SECONDS) {
          propsRef.current.onFatigueEvent(Math.round(eyeClosedDuration));
          eyeClosedStartTime.current = null; // Reset after firing
        }
      }
  
      const currentTime = performance.now();
      if ((currentTime - lastBlinkResetTime.current) / 1000 >= 60) {
        propsRef.current.onBlinksChange(blinkCounter.current);
        blinkCounter.current = 0;
        lastBlinkResetTime.current = currentTime;
      }
    }
  
    canvasCtx.restore();
  
    animationFrameId.current = requestAnimationFrame(predictWebcam);
  }, []);


  const createFaceLandmarker = useCallback(async () => {
    // Temporarily override console.error to suppress the harmless "XNNPACK" message
    const originalConsoleError = console.error;
    console.error = (...args) => {
      if (args.length > 0 && typeof args[0] === 'string' && args[0].includes('XNNPACK')) {
        return;
      }
      originalConsoleError(...args);
    };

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
      originalConsoleError("Error creating FaceLandmarker: ", error);
      setIsModelLoading(false);
      toast({
        variant: "destructive",
        title: "Error de inicialización",
        description: "No se pudo cargar el modelo de detección facial.",
      });
    } finally {
      // Restore the original console.error function
      console.error = originalConsoleError;
    }
  }, [toast]);
  
  useEffect(() => {
    createFaceLandmarker();
  }, [createFaceLandmarker]);

  const stopPredictionAndCamera = useCallback(() => {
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
  }, []);

  const enableCameraAndStartPrediction = useCallback(async () => {
      if (!navigator.mediaDevices?.getUserMedia || !faceLandmarker.current) {
        return;
      }
      
      setHasCameraPermission(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 } } });
        streamRef.current = stream;
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadeddata = () => {
            if (animationFrameId.current) {
              cancelAnimationFrame(animationFrameId.current);
            }
            animationFrameId.current = requestAnimationFrame(predictWebcam);
          };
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
    }, [toast, predictWebcam]);

  useEffect(() => {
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
  }, [isMonitoring, isModelLoading, enableCameraAndStartPrediction, stopPredictionAndCamera]);
  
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
          <div className="relative h-full w-full">
            <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline style={{ display: isMonitoring ? 'block' : 'none' }} />
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            
            {isMonitoring ? (
              <>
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
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <Camera className="h-16 w-16" />
                <p>El monitoreo está desactivado.</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
