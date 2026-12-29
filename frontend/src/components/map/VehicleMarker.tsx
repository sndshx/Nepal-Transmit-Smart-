import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import type { LiveVehicle } from '@/store/fleetStore';
import { cols } from '@/services/collections';

const COLORS = { microbus: '#DC143C', tempo: '#16A34A', bus: '#003893' } as const;
const GLYPH = { microbus: 'M', tempo: 'T', bus: 'B' } as const;
const cache = new Map<string, L.DivIcon>();

function icon(v: LiveVehicle, selected: boolean) {
  const key = `${v.type}-${v.online}-${selected}-${Math.round(v.heading / 45)}`;
  let i = cache.get(key);
  if (!i) {
    const color = v.online ? COLORS[v.type] : '#94A3B8';
    const html = renderToStaticMarkup(
      <div style={{ position: 'relative', width: 34, height: 34 }}>
        {v.online && <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: color, opacity: 0.25 }} className="animate-pulseRing" />}
        <div style={{ position: 'absolute', inset: 3, borderRadius: 999, background: color, border: `3px solid ${selected ? '#F4A300' : '#fff'}`, boxShadow: '0 3px 10px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 12, fontFamily: 'Raleway, sans-serif' }}>{GLYPH[v.type]}</div>
      </div>,
    );
    i = L.divIcon({ html, className: 'vehicle-pin', iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -16] });
    cache.set(key, i);
  }
  return i;
}

export default function VehicleMarker({ vehicle, selected, onClick, popup = true }: { vehicle: LiveVehicle; selected?: boolean; onClick?: (v: LiveVehicle) => void; popup?: boolean }) {
  const route = cols.routes.get(vehicle.routeId);
  return (
    <Marker position={[vehicle.lat, vehicle.lng]} icon={icon(vehicle, !!selected)} eventHandlers={{ click: () => onClick?.(vehicle) }} keyboard>
      {popup && (
        <Popup>
          <div style={{ fontFamily: 'Raleway, sans-serif', minWidth: 150 }}>
            <strong>{vehicle.plate}</strong><br />
            <span>{route?.name}</span><br />
            <span>Load {vehicle.load}/{vehicle.capacity} · {Math.round(vehicle.speed)} km/h</span><br />
            {vehicle.etaMin !== undefined && <span>ETA {vehicle.etaMin} min</span>}
            {!vehicle.online && <><br /><em>Offline</em></>}
          </div>
        </Popup>
      )}
    </Marker>
  );
}
