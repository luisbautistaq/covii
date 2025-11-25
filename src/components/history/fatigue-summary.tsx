"use client";

import { useState, useEffect } from "react";
import { summarizeFatigueEvents, SummarizeFatigueEventsInput } from "@/ai/flows/summarize-fatigue-events";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

interface FatigueSummaryProps {
  eventsForSummary: SummarizeFatigueEventsInput;
}

export default function FatigueSummary({ eventsForSummary }: FatigueSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const generateSummary = async () => {
    setIsLoading(true);
    try {
      if (eventsForSummary.length === 0) {
        setSummary("No hay eventos de fatiga para analizar.");
        return;
      }
      const result = await summarizeFatigueEvents(eventsForSummary);
      setSummary(result.summary);
    } catch (error) {
      console.error("AI summary error:", error);
      toast({
        variant: "destructive",
        title: "Error de IA",
        description: "No se pudo generar el resumen de fatiga.",
      });
      setSummary("Error al generar el resumen. Por favor, inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    generateSummary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle>Resumen con IA</CardTitle>
        <CardDescription>
          Un análisis de tus patrones de fatiga recientes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{summary}</p>
        )}
        <Button onClick={generateSummary} disabled={isLoading} className="w-full">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          {isLoading ? "Generando..." : "Volver a Generar"}
        </Button>
      </CardContent>
    </Card>
  );
}
