import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, HardDrive, Ticket, Trash2, Wifi, WifiOff, Check } from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useOffline } from '@/hooks/useOffline';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as routeService from '@/services/routeService';
import * as bookingService from '@/services/bookingService';
import { cols } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { fmtDateTime } from '@/utils/format';

const OFFLINE_KEY = 'nts-offline';

interface OfflineSnapshot {
  saveForOffline: boolean;
  updatedAt?: string;
  routes: { id: string; name: string; nameNe: string; frequencyMin: number; durationMin: number; stopsCount: number }[];
  stopsDownloaded: boolean;
}

function readSnapshot(): OfflineSnapshot {
  try {
    const raw = localStorage.getItem(OFFLINE_KEY);
    if (raw) return JSON.parse(raw) as OfflineSnapshot;
  } catch { /* ignore */ }
  return { saveForOffline: true, routes: [], stopsDownloaded: false };
}

export default function Offline() {
  const user = useCurrentUser();
  const isOffline = useOffline();
  const { lang, tr } = useT();

  const [snapshot, setSnapshot] = useState<OfflineSnapshot>(readSnapshot);
  const savedRoutesQ = useQuery(() => routeService.listSavedRoutes(user.id), [user.id]);
  const allRoutesQ = useQuery(() => routeService.listRoutes({ activeOnly: true }), []);
  const bookingsQ = useQuery(() => bookingService.listBookings({ userId: user.id }), [user.id]);

  const persist = (next: OfflineSnapshot) => {
    setSnapshot(next);
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(next));
  };

  const toggleSaveMode = () => {
    const next = { ...snapshot, saveForOffline: !snapshot.saveForOffline };
    persist(next);
    toast.info(next.saveForOffline ? tr('Offline caching enabled', 'अफलाइन बचत सक्रिय') : tr('Offline caching paused', 'अफलाइन बचत रोकियो'));
  };

  const downloadRoute = (r: { id: string; name: string; nameNe: string; frequencyMin: number; durationMin: number; stopIds: string[] }) => {
    const exists = snapshot.routes.some((x) => x.id === r.id);
    const entry = { id: r.id, name: r.name, nameNe: r.nameNe, frequencyMin: r.frequencyMin, durationMin: r.durationMin, stopsCount: r.stopIds.length };
    const nextRoutes = exists ? snapshot.routes.map((x) => (x.id === r.id ? entry : x)) : [...snapshot.routes, entry];
    persist({ ...snapshot, routes: nextRoutes, updatedAt: new Date().toISOString() });
    toast.success(tr('Route saved offline', 'रुट अफलाइन सुरक्षित गरियो'));
  };

  const downloadStopsSnapshot = () => {
    const stops = cols.stops.all();
    localStorage.setItem(`${OFFLINE_KEY}:stops`, JSON.stringify(stops));
    persist({ ...snapshot, stopsDownloaded: true, updatedAt: new Date().toISOString() });
    toast.success(tr('Stops & timetables cached', 'स्टप र समयतालिका सुरक्षित गरियो'));
  };

  const clearCache = () => {
    localStorage.removeItem(OFFLINE_KEY);
    localStorage.removeItem(`${OFFLINE_KEY}:stops`);
    setSnapshot({ saveForOffline: snapshot.saveForOffline, routes: [], stopsDownloaded: false });
    toast.info(tr('Offline cache cleared', 'अफलाइन क्यास खाली गरियो'));
  };

  const cachedTickets = (bookingsQ.data ?? []).slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Offline Mode', 'अफलाइन मोड')}</h1>
          <p className="subtle mt-0.5 text-xs">{tr('Access saved routes, timetables and tickets without data', 'इन्टरनेट बिना सुरक्षित रुट र टिकट हेर्नुहोस्')}</p>
        </div>
        <Badge tone={isOffline ? 'warning' : 'success'} dot>
          {isOffline ? <WifiOff className="h-3 w-3" aria-hidden /> : <Wifi className="h-3 w-3" aria-hidden />}
          {isOffline ? tr('Offline', 'अफलाइन') : tr('Online', 'अनलाइन')}
        </Badge>
      </div>

      {/* Toggle & Cache summary */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-secondary" aria-hidden />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{tr('Save data for offline', 'अफलाइनको लागि डेटा बचत')}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {snapshot.routes.length} {tr('routes cached', 'रुट सुरक्षित')}
                {snapshot.stopsDownloaded ? ` · ${tr('Stops cached', 'स्टप सुरक्षित')}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={snapshot.saveForOffline}
            onClick={toggleSaveMode}
            className={`relative h-6 w-11 rounded-full transition ${snapshot.saveForOffline ? 'bg-primary' : 'bg-slate-300 dark:bg-white/20'}`}
          >
            <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition ${snapshot.saveForOffline ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="secondary" className="flex-1" onClick={downloadStopsSnapshot}>
            <Download className="h-3.5 w-3.5" aria-hidden />
            {snapshot.stopsDownloaded ? tr('Update stops snapshot', 'स्टप अपडेट') : tr('Download stops & timetables', 'स्टप डाउनलोड')}
          </Button>
          <Button size="sm" variant="outline" onClick={clearCache} aria-label={tr('Clear cache', 'क्यास खाली गर्नुहोस्')}>
            <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden />
          </Button>
        </div>
      </Card>

      {/* Saved routes */}
      <Card title={tr('Saved & Downloadable Routes', 'सुरक्षित र डाउनलोडयोग्य रुटहरू')}>
        <QueryView q={allRoutesQ} skeleton={<SkeletonCards count={2} />}>
          {(routes) => (
            <div className="space-y-2">
              {routes.map((r) => {
                const downloaded = snapshot.routes.some((x) => x.id === r.id);
                const isSaved = (savedRoutesQ.data ?? []).some((s) => s.id === r.id);
                return (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-black/5 p-3 dark:border-white/10">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {lang === 'ne' ? r.nameNe : r.name}
                        </p>
                        {isSaved && <Badge tone="primary">{tr('Saved', 'बचत')}</Badge>}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {r.stopIds.length} {tr('stops', 'स्टप')} · {tr('Every', 'हरेक')} {r.frequencyMin} min · {r.durationMin} min
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={downloaded ? 'success' : 'outline'}
                      onClick={() => downloadRoute(r)}
                    >
                      {downloaded ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Download className="h-3.5 w-3.5" aria-hidden />}
                      {downloaded ? tr('Cached', 'सुरक्षित') : tr('Download', 'डाउनलोड')}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </QueryView>
      </Card>

      {/* Cached tickets */}
      <Card title={tr('Recent Cached Tickets', 'हालका सुरक्षित टिकटहरू')}>
        {cachedTickets.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{tr('No recent tickets cached yet.', 'हालका टिकटहरू छैनन्।')}</p>
        ) : (
          <div className="space-y-2">
            {cachedTickets.map(({ booking, route, ticket }) => (
              <Link
                key={booking.id}
                to={`/app/ticket/${booking.ticketId}`}
                className="flex items-center justify-between rounded-xl border border-black/5 p-3 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
              >
                <div className="flex items-center gap-2.5">
                  <Ticket className="h-4 w-4 text-primary" aria-hidden />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{lang === 'ne' ? route?.nameNe ?? route?.name : route?.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ticket?.code} · {fmtDateTime(booking.createdAt)}
                    </p>
                  </div>
                </div>
                <Badge tone="neutral">{booking.seats.join(', ')}</Badge>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
