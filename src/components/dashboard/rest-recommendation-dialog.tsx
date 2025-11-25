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
import { Loader2, Hotel, GasStation, MapPin } from "lucide-react";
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
    if (open) {
      setIsLoading(true);
      setSuggestions([]);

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
          } catch (error) {
            console.error("AI suggestion error:", error);
            toast({
              variant: "destructive",
              title: "Error de IA",
              description: "No se pudieron obtener las sugerencias de descanso.",
            });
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
  }, [open, fatigueAlertCount, onOpenChange, toast]);
  
  const getIconForSuggestion = (suggestion: string) => {
    const lowerCaseSuggestion = suggestion.toLowerCase();
    if (lowerCaseSuggestion.includes("hotel") || lowerCaseSuggestion.includes("motel")) {
      return <Hotel className="mr-3 h-5 w-5 text-primary" />;
    }
    if (lowerCaseSuggestion.includes("gas") || lowerCaseSuggestion.includes("grifo")) {
      return <GasStation className="mr-3 h-5 w-5 text-primary" />;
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
