import { Polyline } from 'react-leaflet';
import { useMemo } from 'react';
import { routeLine } from '@/realtime/mockSocket';
import { cols } from '@/services/collections';

export default function RouteLine({ routeId, color, weight = 5, dashed }: { routeId: string; color?: string; weight?: number; dashed?: boolean }) {
  const line = useMemo(() => routeLine(routeId), [routeId]);
  const c = color ?? cols.routes.get(routeId)?.color ?? '#DC143C';
  if (line.length < 2) return null;
  return <Polyline positions={line} pathOptions={{ color: c, weight, opacity: 0.85, dashArray: dashed ? '8 8' : undefined, lineCap: 'round' }} />;
}
