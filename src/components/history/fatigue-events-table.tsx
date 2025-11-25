
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FatigueEvent } from "@/lib/types";
import { Clock, Bed, Eye } from "lucide-react";

interface FatigueEventsTableProps {
  events: FatigueEvent[];
}

export default function FatigueEventsTable({ events }: FatigueEventsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro de Sesiones</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Hora</TableHead>
              <TableHead>Tiempo de Conducción</TableHead>
              <TableHead>Parpadeos/min</TableHead>
              <TableHead className="text-right">Total Microsueños</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length > 0 ? (
              events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.date}</TableCell>
                  <TableCell>{event.time}</TableCell>
                   <TableCell>
                      <Badge variant="secondary">
                        <Clock className="mr-1 h-3 w-3" />
                        {event.totalDrivingTime}
                      </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      <Eye className="mr-1 h-3 w-3" />
                      {event.blinksPerMin ?? "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={event.totalMicrosleeps && event.totalMicrosleeps > 0 ? "destructive" : "default"}>
                      <Bed className="mr-1 h-3 w-3" />
                      {event.totalMicrosleeps}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No se han registrado sesiones de conducción.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
