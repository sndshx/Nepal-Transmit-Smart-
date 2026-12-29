import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Bus, CheckCircle2, Clock, MapPin, Navigation, Share2, ShieldAlert, Ticket } from 'lucide-react';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as bookingService from '@/services/bookingService';
import { cols } from '@/services/collections';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';
import { fmtDateTime, minutesUntil } from '@/utils/format';

export default function Boarding() {
  const user = useCurrentUser();
  const { lang, tr } = useT();
  const navigate = useNavigate();
  const [marking, setMarking] = useState(false);

  const q = useQuery(() => bookingService.listBookings({ userId: user.id, status: 'confirmed' }), [user.id]);
  const liveVehicles = useLiveVehicles();

  const nextBooking = useMemo(() => {
    if (!q.data?.length) return undefined;
    return [...q.data].sort((a, b) => {
      const ta = a.trip ? new Date(a.trip.departure).getTime() : 0;
      const tb = b.trip ? new Date(b.trip.departure).getTime() : 0;
      return ta - tb;
    })[0];
  }, [q.data]);

  const handleConfirmBoarded = async (ticketId: string) => {
    setMarking(true);
    try {
      await bookingService.markBoarded(ticketId);
      toast.success(tr('Boarded!', 'बोर्ड गरियो!'), tr('Journey mode started. Have a safe trip!', 'यात्रा मोड सुरु भयो। शुभ यात्रा!'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Failed to confirm boarding', 'बोर्डिङ पुष्टि गर्न असफल'));
    } finally {
      setMarking(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {tr('Boarding & Live Journey', 'बोर्डिङ र प्रत्यक्ष यात्रा')}
        </h1>
        <p className="subtle mt-0.5 text-xs">
          {tr('Show your QR to the conductor or track your ride', 'कन्डक्टरलाई QR देखाउनुहोस् वा यात्रा ट्र्याक गर्नुहोस्')}
        </p>
      </div>

      <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
        {() => {
          if (!nextBooking || !nextBooking.ticket) {
            return (
              <EmptyState
                icon={<Ticket className="h-7 w-7" />}
                title={tr('No active ticket to board', 'बोर्ड गर्नको लागि सक्रिय टिकट छैन')}
                message={tr('Book a trip first and your boarding pass will appear here.', 'पहिले यात्रा बुक गर्नुहोस्, तपाईंको बोर्डिङ पास यहाँ देखिनेछ।')}
                action={
                  <Link to="/app/search">
                    <Button>{tr('Search routes', 'रुट खोज्नुहोस्')}</Button>
                  </Link>
                }
              />
            );
          }

          const { booking, trip, route, vehicle, ticket, from, to } = nextBooking;
          const liveV = vehicle ? liveVehicles.find((v) => v.id === vehicle.id) : undefined;
          const isBoarded = ticket.used;
          const etaMin = liveV?.etaMin ?? (trip ? Math.max(5, Math.abs(minutesUntil(trip.arrival))) : route?.durationMin ?? 25);
          const stopNames = route?.stopIds.map((id) => cols.stops.get(id)).filter(Boolean) ?? [];
          const progressPct = isBoarded ? Math.min(90, Math.max(25, Math.round(((liveV?.load ?? 12) % 65) + 25))) : 0;

          return (
            <div className="space-y-4">
              {/* Route & Vehicle Header */}
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone={isBoarded ? 'primary' : 'success'} dot>
                      {isBoarded ? tr('In Journey', 'यात्रामा') : tr('Ready to Board', 'बोर्ड गर्न तयार')}
                    </Badge>
                    <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                      {lang === 'ne' ? route?.nameNe ?? route?.name : route?.name ?? tr('Transit Trip', 'यात्रा')}
                    </h2>
                    {from && to && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
                        {lang === 'ne' ? from.nameNe : from.name} → {lang === 'ne' ? to.nameNe : to.name}
                      </p>
                    )}
                  </div>
                  {liveV && (
                    <Badge tone={liveV.online ? 'success' : 'neutral'} dot>
                      {liveV.online ? tr('Live GPS', 'लाइभ GPS') : tr('Offline', 'अफलाइन')}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center dark:bg-navy-700/60">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Vehicle', 'गाडी')}</p>
                    <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">{vehicle?.plate ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Seats', 'सिट')}</p>
                    <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">{booking.seats.join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('ETA', 'अनुमानित समय')}</p>
                    <p className="mt-0.5 text-xs font-extrabold text-primary">{etaMin} {tr('min', 'मि.')}</p>
                  </div>
                </div>

                {trip && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden />
                    {tr('Departure:', 'प्रस्थान:')} {fmtDateTime(trip.departure)}
                  </p>
                )}
              </Card>

              {!isBoarded ? (
                /* Pre-boarding QR view */
                <Card className="flex flex-col items-center text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tr('Conductor Verification QR', 'कन्डक्टर जाँच QR')}
                  </p>
                  <div className="mt-3 rounded-3xl border-4 border-primary/15 bg-white p-4 shadow-soft">
                    <QRCodeSVG value={ticket.code} size={188} level="M" />
                  </div>
                  <p className="mt-3 font-mono text-sm font-extrabold tracking-widest text-slate-900 dark:text-white">
                    {ticket.code}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {tr('Show this code when boarding the vehicle', 'गाडी चढ्दा यो कोड देखाउनुहोस्')}
                  </p>

                  <div className="mt-5 flex w-full flex-col gap-2">
                    <Button full size="lg" loading={marking} onClick={() => handleConfirmBoarded(ticket.id)}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      {tr('Confirm boarded', 'चढेको पुष्टि गर्नुहोस्')}
                    </Button>
                    {vehicle && (
                      <Link to={`/app/track/${vehicle.id}`} className="w-full">
                        <Button full variant="outline">
                          <Navigation className="h-4 w-4" aria-hidden />
                          {tr('Track incoming vehicle', 'आउँदै गरेको गाडी हेर्नुहोस्')}
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              ) : (
                /* Journey mode view */
                <Card className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Bus className="h-5 w-5" aria-hidden />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {tr('Journey in progress', 'यात्रा जारी छ')}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {liveV ? `${Math.round(liveV.speed)} km/h · ${etaMin} min left` : `${etaMin} min left`}
                        </p>
                      </div>
                    </div>
                    <Badge tone={statusTone('ongoing')}>{progressPct}%</Badge>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    {stopNames.length > 0 && (
                      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>{lang === 'ne' ? stopNames[0]?.nameNe : stopNames[0]?.name}</span>
                        <span>{lang === 'ne' ? stopNames[stopNames.length - 1]?.nameNe : stopNames[stopNames.length - 1]?.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link to={`/app/share/${booking.tripId}`} className="w-full">
                      <Button full variant="secondary">
                        <Share2 className="h-4 w-4" aria-hidden />
                        {tr('Share trip', 'यात्रा सेयर')}
                      </Button>
                    </Link>
                    <Link to={`/app/sos${vehicle ? `?vehicleId=${vehicle.id}` : ''}`} className="w-full">
                      <Button full variant="danger">
                        <ShieldAlert className="h-4 w-4" aria-hidden />
                        {tr('SOS', 'SOS')}
                      </Button>
                    </Link>
                  </div>

                  <Button
                    full
                    variant="success"
                    size="lg"
                    onClick={() => navigate(`/app/trips/${booking.id}`)}
                  >
                    {tr('End journey & rate trip', 'यात्रा समाप्त र मूल्याङ्कन')}
                  </Button>
                </Card>
              )}
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
