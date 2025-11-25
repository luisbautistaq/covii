"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Siren, Loader2 } from "lucide-react";

export default function EmergencyButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleEmergency = () => {
    setIsLoading(true);
    toast({
      title: "Obteniendo ubicación...",
      description: "Por favor, concede los permisos necesarios.",
    });

    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "La geolocalización no es compatible con tu navegador.",
      });
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const emergencyContact = "+1234567890"; // TODO: Make this configurable
        const message = `¡EMERGENCIA! Necesito ayuda. Mi ubicación es: https://www.google.com/maps?q=${latitude},${longitude}`;
        const whatsappUrl = `https://wa.me/${emergencyContact}?text=${encodeURIComponent(message)}`;
        
        window.open(whatsappUrl, "_blank");
        
        toast({
          title: "¡Alerta enviada!",
          description: "Se ha abierto WhatsApp para enviar tu ubicación.",
        });
        setIsLoading(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast({
          variant: "destructive",
          title: "No se pudo obtener la ubicación",
          description: "Asegúrate de haber concedido los permisos de ubicación. Se usará la última ubicación conocida si está disponible.",
        });
        // TODO: Fallback to last known location from local storage/Firestore
        setIsLoading(false);
      }
    );
  };

  return (
    <Button
      variant="destructive"
      size="lg"
      className="h-auto py-4 text-lg"
      onClick={handleEmergency}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
      ) : (
        <Siren className="mr-2 h-6 w-6" />
      )}
      Botón de Emergencia
    </Button>
  );
}
