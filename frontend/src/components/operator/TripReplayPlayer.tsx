import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, Gauge, MapPin, Pause, Play, RotateCcw } from 'lucide-react';
import { useT } from '@/i18n';
import { positionAt, routeLine } from '@/realtime/mockSocket';
import type { LiveVehicle } from '@/store/fleetStore';
import type { Route } from '@/types/route';
import type { Stop } from '@/types/stop';
import type { Trip } from '@/types/trip';
import type { Vehicle } from '@/types/vehicle';
import LiveMap from '@/components/map/LiveMap';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { cn } from '@/utils/format';

interface ReplayEvent {
  id: string;
  progress: number;
  kind: 'stop' | 'speed' | 'delay';
  title: string;
  detail: string;
  timeLabel: string;
}

interface TripReplayPlayerProps {
  vehicle: Vehicle;
  route?: Route;
  trip?: Trip;
  stops: Stop[];
}

export default function TripReplayPlayer({ vehicle, route, trip, stops }: TripReplayPlayerProps) {
  const { tr } = useT();
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);

  const line = useMemo(() => (route ? routeLine(route.id) : []), [route]);
  const routeStops = useMemo(() => {
    if (!route) return [];
    const map = new Map(stops.map((s) => [s.id, s]));
    return route.stopIds.map((id) => map.get(id)).filter((s): s is Stop => !!s);
  }, [route, stops]);

  useEffect(() => {
    setProgress(0);
    setPlaying(false);
  }, [vehicle.id, trip?.id]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        const next = p + 0.8 * speed;
        if (next >= 100) {
          setPlaying(false);
          return 100;
        }
        return next;
      });
    }, 150);
    return () => clearInterval(id);
  }, [playing, speed]);

  const pos = useMemo(() => positionAt(line, progress / 100), [line, progress]);

  const seed = vehicle.id.charCodeAt(vehicle.id.length - 1) + (trip?.id.charCodeAt(trip.id.length - 1) ?? 0);
  const currentSpeed = playing || (progress > 0 && progress < 100)
    ? Math.round(22 + Math.abs(Math.sin((progress + seed) * 0.14)) * 24)
    : 0;

  const replayVehicle: LiveVehicle = {
    ...vehicle,
    lat: pos.lat,
    lng: pos.lng,
    heading: pos.heading,
    speed: currentSpeed,
    online: true,
  };

  const events = useMemo<ReplayEvent[]>(() => {
    const out: ReplayEvent[] = [];
    const dur = route?.durationMin ?? 45;
    const fmtOffset = (pct: number) => {
      const base = trip ? new Date(trip.departure).getTime() : Date.now() - dur * 60000;
      return new Date(base + (pct / 100) * dur * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    };

    routeStops.forEach((s, idx) => {
      const pct = routeStops.length <= 1 ? 0 : Math.round((idx / (routeStops.length - 1)) * 100);
      out.push({
        id: `ev-stop-${s.id}`,
        progress: pct,
        kind: 'stop',
        title: tr(`Arrived at ${s.name}`, `${s.nameNe} मा पुग्यो`),
        detail: tr(`Stop ${idx + 1} of ${routeStops.length}`, `स्टप ${idx + 1} / ${routeStops.length}`),
        timeLabel: fmtOffset(pct),
      });
    });

    const spikePct = 35 + (seed % 30);
    out.push({
      id: 'ev-speed',
      progress: spikePct,
      kind: 'speed',
      title: tr('Speed spike detected', 'उच्च गति पत्ता लाग्यो'),
      detail: tr(`${48 + (seed % 9)} km/h on open stretch`, `खुला खण्डमा ${48 + (seed % 9)} कि.मि./घण्टा`),
      timeLabel: fmtOffset(spikePct),
    });

    const delayMin = trip?.delayMin ?? 0;
    if (delayMin > 0) {
      const delayPct = 58;
      out.push({
        id: 'ev-delay',
        progress: delayPct,
        kind: 'delay',
        title: tr(`Traffic delay (+${delayMin} min)`, `ट्राफिक ढिलाइ (+${delayMin} मिनेट)`),
        detail: tr('Congestion near junction', 'चोक नजिक जाम'),
        timeLabel: fmtOffset(delayPct),
      });
    }

    return out.sort((a, b) => a.progress - b.progress);
  }, [routeStops, route?.durationMin, trip, seed, tr]);

  const avgSpeed = route ? Math.round((route.distanceKm / Math.max(1, route.durationMin / 60)) * 10) / 10 : 24;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card overflow-hidden p-3 lg:col-span-2">
          <LiveMap
            vehicles={[replayVehicle]}
            stops={routeStops}
            routeIds={route ? [route.id] : []}
            fitPoints={line.length > 1 ? line : undefined}
            selectedVehicleId={vehicle.id}
            height={420}
          />
          <div className="mt-3 space-y-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    if (progress >= 100) setProgress(0);
                    setPlaying((p) => !p);
                  }}
                  aria-label={playing ? tr('Pause replay', 'रोक्नुहोस्') : tr('Play replay', 'चलाउनुहोस्')}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {playing ? tr('Pause', 'रोक्नुहोस्') : tr('Play', 'चलाउनुहोस्')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPlaying(false);
                    setProgress(0);
                  }}
                  aria-label={tr('Reset replay', 'रिसेट')}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label={tr('Playback speed', 'गति')}>
                {([1, 2, 4] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-xs font-bold transition',
                      speed === s
                        ? 'bg-primary text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-navy-600 dark:text-slate-300 dark:hover:bg-white/10',
                    )}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>{tr('Progress', 'प्रगति')}: {Math.round(progress)}%</span>
                <span>{currentSpeed} km/h</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={progress}
                onChange={(e) => {
                  setPlaying(false);
                  setProgress(Number(e.target.value));
                }}
                aria-label={tr('Trip replay timeline slider', 'यात्रा रिप्ले स्लाइडर')}
                className="h-2 w-full cursor-pointer accent-primary"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card grid grid-cols-2 gap-3 p-4">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Distance', 'दूरी')}</p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{route?.distanceKm ?? 12.4} km</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Avg speed', 'औसत गति')}</p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{avgSpeed} km/h</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Stops', 'स्टपहरू')}</p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{routeStops.length}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Delay', 'ढिलाइ')}</p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{trip?.delayMin ?? 0} min</p>
            </div>
          </div>

          <div className="card p-4">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              {tr('Timeline events', 'समयरेखा घटनाहरू')}
            </h3>
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {events.map((ev) => {
                const passed = progress >= ev.progress;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setProgress(ev.progress);
                    }}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition',
                      passed
                        ? 'border-primary/30 bg-primary/5 dark:border-primary/40 dark:bg-primary/10'
                        : 'border-black/5 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-navy-600/50 dark:hover:bg-white/5',
                    )}
                  >
                    <div className="mt-0.5 shrink-0">
                      {ev.kind === 'stop' && <MapPin className="h-4 w-4 text-secondary dark:text-blue-300" />}
                      {ev.kind === 'speed' && <Gauge className="h-4 w-4 text-warning" />}
                      {ev.kind === 'delay' && <AlertTriangle className="h-4 w-4 text-danger" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{ev.title}</p>
                        <Badge tone={ev.kind === 'delay' ? 'danger' : ev.kind === 'speed' ? 'warning' : 'secondary'}>
                          {ev.progress}%
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{ev.detail}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3" /> {ev.timeLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
