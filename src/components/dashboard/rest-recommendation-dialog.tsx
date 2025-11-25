"use client";

import { useState, useEffect } from "react";
import { suggestNearbyRestStops } from "@/ai/flows/suggest-nearby-rest-stops";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Hotel, Fuel, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface RestRecommendationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fatigueAlertCount: number;
}

export default function RestRecommendationDialog({
  open,
  onOpenChange,
  fatigueAlertCount,
}: RestRecommendationDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();
  const [currentLocation, setCurrentLocation] = useState<string | null>(null);

  useEffect(() => {
    // Only fetch if the dialog is open and we don't already have suggestions.
    if (open && suggestions.length === 0) {
      setIsLoading(true);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = `${position.coords.latitude}, ${position.coords.longitude}`;
          setCurrentLocation(location);
          try {
            const result = await suggestNearbyRestStops({
              fatigueAlertCount,
              currentLocation: location,
            });

            if (result.shouldSuggestRest && result.suggestions.length > 0) {
              setSuggestions(result.suggestions);
            } else {
              toast({
                title: "Todo bien por ahora",
                description: "No se requieren paradas de descanso inmediatas.",
              });
              onOpenChange(false); // Close dialog if no suggestions
            }
          } catch (error: any) {
            console.error("AI suggestion error:", error);
            let description = "No se pudieron obtener las sugerencias de descanso.";
            if (error.message && (error.message.includes('429') || error.message.toLowerCase().includes('too many requests'))) {
              description = "Se ha excedido la cuota de la API. Por favor, inténtalo más tarde."
            }
            toast({
              variant: "destructive",
              title: "Error de IA",
              description: description,
            });
            onOpenChange(false);
          } finally {
            setIsLoading(false);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          toast({
            variant: "destructive",
            title: "Error de ubicación",
            description: "No se pudo obtener tu ubicación para darte recomendaciones.",
          });
          setIsLoading(false);
          onOpenChange(false);
        }
      );
    }
     // Reset suggestions when the dialog is closed.
     if (!open) {
      setTimeout(() => setSuggestions([]), 300);
    }
  }, [open, fatigueAlertCount, onOpenChange, toast, suggestions.length]);
  
  const getIconForSuggestion = (suggestion: string) => {
    const lowerCaseSuggestion = suggestion.toLowerCase();
    if (lowerCaseSuggestion.includes("hotel") || lowerCaseSuggestion.includes("motel")) {
      return <Hotel className="mr-3 h-5 w-5 text-primary" />;
    }
    if (lowerCaseSuggestion.includes("gas") || lowerCaseSuggestion.includes("grifo")) {
      return <Fuel className="mr-3 h-5 w-5 text-primary" />;
    }
    return <MapPin className="mr-3 h-5 w-5 text-primary" />;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Recomendaciones de Descanso</DialogTitle>
          <DialogDescription>
            Hemos detectado múltiples alertas de fatiga. Te recomendamos tomar un descanso en uno de los siguientes lugares seguros.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Buscando lugares cercanos...</span>
            </div>
          ) : (
            <ul className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-center rounded-md border p-3">
                  {getIconForSuggestion(suggestion)}
                  <span className="flex-1">{suggestion}</span>
                  <Button variant="ghost" size="sm" onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(suggestion)}`, '_blank')}>
                    Ver en mapa
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
