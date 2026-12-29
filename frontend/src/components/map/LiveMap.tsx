import { useEffect, type ReactNode } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { LiveVehicle } from '@/store/fleetStore';
import type { Stop } from '@/types/stop';
import VehicleMarker from './VehicleMarker';
import StopMarker from './StopMarker';
import RouteLine from './RouteLine';

export const KTM_CENTER: [number, number] = [27.6980, 85.3200];

function Follow({ target }: { target?: [number, number] }) {
  const map = useMap();
  useEffect(() => { if (target) map.panTo(target, { animate: true, duration: 1 }); }, [target, map]);
  return null;
}
function Fit({ points }: { points?: [number, number][] }) {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => { if (points && points.length > 1) map.fitBounds(points, { padding: [40, 40] }); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export interface LiveMapProps {
  center?: [number, number]; zoom?: number; vehicles?: LiveVehicle[]; stops?: Stop[]; routeIds?: string[]; highlightStopIds?: string[];
  selectedVehicleId?: string; followVehicleId?: string; fitPoints?: [number, number][]; className?: string; height?: string | number;
  onVehicleClick?: (v: LiveVehicle) => void; onStopClick?: (s: Stop) => void; interactive?: boolean; children?: ReactNode;
}

/** OpenStreetMap (Leaflet) with live vehicles, stops and route polylines. */
export default function LiveMap({ center = KTM_CENTER, zoom = 12, vehicles = [], stops = [], routeIds = [], highlightStopIds = [], selectedVehicleId, followVehicleId, fitPoints, className, height = 360, onVehicleClick, onStopClick, interactive = true, children }: LiveMapProps) {
  const follow = followVehicleId ? vehicles.find((v) => v.id === followVehicleId) : undefined;
  return (
    <div className={`overflow-hidden rounded-2xl ${className ?? ''}`} style={{ height }} role="region" aria-label="Live map">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={interactive} dragging={interactive} zoomControl={interactive} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {routeIds.map((id) => <RouteLine key={id} routeId={id} />)}
        {stops.map((s) => <StopMarker key={s.id} stop={s} highlight={highlightStopIds.includes(s.id)} onClick={onStopClick} />)}
        {vehicles.map((v) => <VehicleMarker key={v.id} vehicle={v} selected={v.id === selectedVehicleId} onClick={onVehicleClick} />)}
        <Follow target={follow ? [follow.lat, follow.lng] : undefined} />
        <Fit points={fitPoints} />
        {children}
      </MapContainer>
    </div>
  );
}
