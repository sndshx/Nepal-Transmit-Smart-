import { useEffect, useRef, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, ExternalLink, Eye, Layers, LocateFixed, MoveHorizontal, X } from 'lucide-react';
import { cities } from '@/mocks/stops';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

interface NepalRealMapProps {
  selectedCity: string;
  onSelectCity: (name: string) => void;
}

type MapStyle = 'street' | 'satellite' | 'terrain';

const NEPAL_CENTER: [number, number] = [27.55, 85.2];
const STREET_BG_URL = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1920&q=80';

function MapFocusController({ selectedCity }: { selectedCity: string }) {
  const map = useMap();

  useEffect(() => {
    if (selectedCity === '__all__') {
      map.flyTo(NEPAL_CENTER, 7, { duration: 0.9 });
      return;
    }
    const found = cities.find((c) => c.name === selectedCity || c.name.startsWith(selectedCity));
    if (found) {
      map.flyTo([found.lat, found.lng], 14, { duration: 0.9 });
    }
  }, [selectedCity, map]);

  return null;
}

export default function NepalRealMap({ selectedCity, onSelectCity }: NepalRealMapProps) {
  const { tr } = useT();
  const [mapStyle, setMapStyle] = useState<MapStyle>('street');
  const [streetViewCity, setStreetViewCity] = useState<string | null>(null);
  const [panX, setPanX] = useState(50);
  const draggingRef = useRef<{ active: boolean; startX: number; startPan: number }>({
    active: false,
    startX: 0,
    startPan: 50,
  });

  const activeSvCity =
    cities.find((c) => c.name === streetViewCity || c.name.startsWith(streetViewCity ?? '')) ?? cities[0];

  const styles: { id: MapStyle; labelEn: string; labelNe: string }[] = [
    { id: 'street', labelEn: 'Map', labelNe: 'नक्सा' },
    { id: 'satellite', labelEn: 'Satellite', labelNe: 'स्याटेलाइट' },
    { id: 'terrain', labelEn: 'Terrain', labelNe: 'भू-भाग' },
  ];

  const openStreetView = (cityName?: string) => {
    const target = cityName && cityName !== '__all__' ? cityName : selectedCity !== '__all__' ? selectedCity : 'Kathmandu';
    setStreetViewCity(target);
    onSelectCity(target);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = { active: true, startX: e.clientX, startPan: panX };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const next = Math.max(0, Math.min(100, draggingRef.current.startPan - dx * 0.15));
    setPanX(next);
  };

  const onPointerUp = () => {
    draggingRef.current.active = false;
  };

  const headingDeg = Math.round((panX / 100) * 360);

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-3xl shadow-lift sm:h-[460px]">
      <MapContainer
        center={NEPAL_CENTER}
        zoom={7}
        minZoom={6}
        maxZoom={19}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        touchZoom={true}
        className={cn('z-0 h-full w-full', mapStyle === 'satellite' && 'satellite-map')}
      >
        {mapStyle === 'street' && (
          <TileLayer
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}

        {mapStyle === 'satellite' && (
          <>
            <TileLayer
              maxZoom={19}
              attribution="Tiles &copy; Esri"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            <TileLayer
              maxZoom={19}
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
            />
          </>
        )}

        {mapStyle === 'terrain' && (
          <TileLayer
            maxZoom={17}
            attribution="Map data &copy; OpenTopoMap"
            url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
          />
        )}

        <MapFocusController selectedCity={selectedCity} />

        {cities.map((city) => {
          const isSelected = selectedCity === city.name || selectedCity.startsWith(city.name);
          const color = city.live ? '#10B981' : '#F4A300';
          return (
            <CircleMarker
              key={city.id}
              center={[city.lat, city.lng]}
              radius={isSelected ? 11 : 8}
              pathOptions={{
                color: '#FFFFFF',
                weight: 2,
                fillColor: color,
                fillOpacity: 0.95,
              }}
              eventHandlers={{
                click: () => onSelectCity(city.name),
              }}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                <div className="font-sans text-xs font-bold">
                  <div>{tr(city.name, city.nameNe)}</div>
                  <div style={{ color: city.live ? '#059669' : '#D97706' }}>
                    {city.live ? tr('Live now', 'लाइभ सेवा') : tr('Coming soon', 'छिट्टै आउँदैछ')}
                  </div>
                </div>
              </Tooltip>
              <Popup>
                <div className="space-y-2 font-sans text-xs">
                  <div className="font-extrabold text-slate-900">{tr(city.name, city.nameNe)}</div>
                  <div className="text-slate-600">
                    {city.lat.toFixed(2)}°N, {city.lng.toFixed(2)}°E
                  </div>
                  <button
                    type="button"
                    onClick={() => openStreetView(city.name)}
                    className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white"
                  >
                    <Eye className="h-3 w-3" />
                    {tr('Street View', 'स्ट्रिट भ्यू')}
                  </button>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Top-Right View Switcher: Map / Satellite / Terrain / Street View */}
      <div className="pointer-events-auto absolute right-3 top-3 z-[400] flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-white/95 p-1 shadow-md backdrop-blur-md dark:border-white/15 dark:bg-navy/95">
        <Layers className="ml-2 mr-0.5 hidden h-3.5 w-3.5 text-primary sm:block" />
        {styles.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setStreetViewCity(null);
              setMapStyle(s.id);
            }}
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-bold transition sm:px-3',
              !streetViewCity && mapStyle === s.id
                ? 'bg-primary text-white shadow-sm'
                : 'text-secondary hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10',
            )}
          >
            {tr(s.labelEn, s.labelNe)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => (streetViewCity ? setStreetViewCity(null) : openStreetView())}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition sm:px-3',
            streetViewCity
              ? 'bg-accent text-navy shadow-sm'
              : 'text-secondary hover:bg-black/5 dark:text-accent dark:hover:bg-white/10',
          )}
        >
          <Eye className="h-3 w-3" />
          {tr('Street View', 'स्ट्रिट भ्यू')}
        </button>
      </div>

      {/* Bottom Legend + All Nepal Reset */}
      {!streetViewCity && (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-full border border-black/10 bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-secondary shadow backdrop-blur-md dark:border-white/15 dark:bg-navy/95 dark:text-white">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {tr('Live', 'लाइभ')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            {tr('Soon', 'छिट्टै')}
          </span>
          <button
            type="button"
            onClick={() => onSelectCity('__all__')}
            className="inline-flex items-center gap-1 border-l border-black/10 pl-2.5 text-primary hover:underline dark:border-white/20 dark:text-accent"
          >
            <LocateFixed className="h-3 w-3" />
            {tr('All Nepal', 'सम्पूर्ण नेपाल')}
          </button>
        </div>
      )}

      {/* Interactive 360° Street View Overlay + Google Street View Launch */}
      {streetViewCity && (
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="absolute inset-0 z-[500] cursor-grab select-none overflow-hidden bg-navy active:cursor-grabbing"
        >
          <div
            className="h-full w-full bg-cover transition-[background-position] duration-75"
            style={{
              backgroundImage: `url(${STREET_BG_URL})`,
              backgroundPosition: `${panX}% 55%`,
              filter: 'brightness(0.78) contrast(1.08)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy via-transparent to-navy/70" />

          {/* Top Bar */}
          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
            <div className="rounded-full border border-white/20 bg-navy/85 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
              <span className="text-accent">{tr('Street View', 'स्ट्रिट भ्यू')}</span> · {tr(activeSvCity.name, activeSvCity.nameNe)} ({activeSvCity.lat.toFixed(2)}°N, {activeSvCity.lng.toFixed(2)}°E)
            </div>
            <button
              type="button"
              onClick={() => setStreetViewCity(null)}
              aria-label="Close Street View"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-navy/85 text-white backdrop-blur-md hover:bg-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center Drag Hint & Transit Corridor Pin */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-2 text-center text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/80 px-3.5 py-1 text-[11px] font-bold backdrop-blur-md">
              <MoveHorizontal className="h-3.5 w-3.5 text-accent" />
              {tr('Drag left / right to look around 360°', 'वरिपरि हेर्न बायाँ / दायाँ तान्नुहोस्')} · {headingDeg}°
            </span>
          </div>

          {/* Bottom Controls: Compass + Open Real Google Street View */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-navy/85 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 text-accent" />
              <span>{activeSvCity.live ? tr('Live Transit Stop', 'लाइभ बिसौनी') : tr('Phase 2/3 Corridor', 'चरण २/३ रुट')}</span>
            </div>

            <a
              href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${activeSvCity.lat},${activeSvCity.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-primary-600"
            >
              {tr('Open Google Street View', 'Google Street View खोल्नुहोस्')}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
