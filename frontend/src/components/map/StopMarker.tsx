import { CircleMarker, Popup } from 'react-leaflet';
import type { Stop } from '@/types/stop';
import { useLangStore } from '@/store/langStore';

export default function StopMarker({ stop, highlight, onClick }: { stop: Stop; highlight?: boolean; onClick?: (s: Stop) => void }) {
  const lang = useLangStore((s) => s.lang);
  return (
    <CircleMarker center={[stop.lat, stop.lng]} radius={highlight ? 9 : 6} pathOptions={{ color: '#003893', weight: 3, fillColor: highlight ? '#F4A300' : '#fff', fillOpacity: 1 }} eventHandlers={{ click: () => onClick?.(stop) }}>
      <Popup><span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 700 }}>{lang === 'ne' ? stop.nameNe : stop.name}</span><br /><span style={{ fontFamily: 'Raleway, sans-serif' }}>{stop.city}</span></Popup>
    </CircleMarker>
  );
}
