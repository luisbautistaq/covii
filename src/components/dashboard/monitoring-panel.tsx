"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Camera } from "lucide-react";

interface MonitoringPanelProps {
  isMonitoring: boolean;
}

export default function MonitoringPanel({ isMonitoring }: MonitoringPanelProps) {
  const cameraFeedImage = PlaceHolderImages.find(img => img.id === "camera-feed");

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
          {isMonitoring && cameraFeedImage ? (
            <Image
              src={cameraFeedImage.imageUrl}
              alt={cameraFeedImage.description}
              width={800}
              height={600}
              className="h-full w-full object-cover"
              data-ai-hint={cameraFeedImage.imageHint}
            />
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
