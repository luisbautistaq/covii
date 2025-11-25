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
import { AlertTriangle, Clock } from "lucide-react";

interface FatigueEventsTableProps {
  events: FatigueEvent[];
}

export default function FatigueEventsTable({ events }: FatigueEventsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro Detallado</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Hora</TableHead>
              <TableHead className="text-right">Duración</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length > 0 ? (
              events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.date}</TableCell>
                  <TableCell>{event.time}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="destructive">
                      <Clock className="mr-1 h-3 w-3" />
                      {event.duration}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No se han registrado eventos de fatiga.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
