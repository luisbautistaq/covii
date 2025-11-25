"use client";

import { useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface FatigueAlertProps {
  show: boolean;
  onDismiss: () => void;
}

export default function FatigueAlert({ show, onDismiss }: FatigueAlertProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio("/alert-sound.mp3"); // Ensure you have this audio file in /public
    }
  }, []);

  useEffect(() => {
    if (show) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
      try {
        if (navigator.vibrate) {
          navigator.vibrate([500, 200, 500]); // Vibrate pattern
        }
      } catch (e) {
        console.error("Vibration failed:", e);
      }
    }
  }, [show]);

  if (!show) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex animate-pulse items-center justify-center bg-destructive/90">
      <div className="flex flex-col items-center gap-6 text-center text-destructive-foreground">
        <AlertTriangle className="h-32 w-32" />
        <h1 className="text-5xl font-bold">¡ALERTA DE FATIGA!</h1>
        <p className="text-2xl">Se ha detectado posible somnolencia.</p>
        <Button
          size="lg"
          className="mt-8 bg-destructive-foreground text-destructive hover:bg-destructive-foreground/90"
          onClick={onDismiss}
        >
          Entendido
        </Button>
      </div>
    </div>
  );
}
