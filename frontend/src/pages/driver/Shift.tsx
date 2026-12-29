import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Play, Square, Timer, Ticket } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { ConfirmModal } from '@/components/common/Modal';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { toast } from '@/store/notificationStore';
import { fmtTime, npr } from '@/utils/format';

function formatTimer(since?: string): string {
  if (!since) return '00:00:00';
  const sec = Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function Shift() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const q = useQuery(async () => {
    const shift = tripService.getShift(user.id);
    const trips = await tripService.listTrips({ driverId: user.id, upcomingOnly: true });
    return { shift, trips };
  }, [user.id]);

  const [elapsed, setElapsed] = useState(() => formatTimer(q.data?.shift.since));
  useEffect(() => {
    const since = q.data?.shift.since;
    if (!q.data?.shift.active || !since) { setElapsed('00:00:00'); return; }
    setElapsed(formatTimer(since));
    const id = window.setInterval(() => setElapsed(formatTimer(since)), 1000);
    return () => clearInterval(id);
  }, [q.data?.shift.active, q.data?.shift.since]);

  const handleStart = async () => {
    setBusy(true);
    try {
      await tripService.startShift(user.id);
      toast.success(tr('Shift started', 'सिफ्ट सुरु भयो'));
      q.reload();
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = async () => {
    setBusy(true);
    try {
      await tripService.endShift(user.id);
      setConfirmEnd(false);
      toast.success(tr('Shift ended', 'सिफ्ट अन्त्य भयो'));
      nav('/driver/dashboard');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Active shift', 'सक्रिय सिफ्ट')}
        subtitle={tr('आजको सिफ्ट र तोकिएका यात्राहरू', 'आजको सिफ्ट र तोकिएका यात्राहरू')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {({ shift, trips }) =>
          !shift.active ? (
            <Card>
              <EmptyState
                icon={<Timer className="h-7 w-7" />}
                title={tr('No active shift', 'कुनै सक्रिय सिफ्ट छैन')}
                message={tr('Start your shift to view assigned trips and begin driving.', 'तोकिएका यात्राहरू हेर्न र गाडी चलाउन सिफ्ट सुरु गर्नुहोस्।')}
                action={
                  <Button variant="success" size="lg" loading={busy} onClick={handleStart}>
                    <Play className="h-4 w-4 fill-current" />
                    {tr('Start shift', 'सिफ्ट सुरु गर्नुहोस्')}
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Live shift timer card */}
              <Card className="border-2 border-success/30 bg-gradient-to-br from-success/10 via-white to-white dark:via-navy-800 dark:to-navy-800">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Badge tone="success" dot>{tr('On duty', 'ड्युटीमा')}</Badge>
                    <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {elapsed}
                    </p>
                    {shift.since && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tr('Started at', 'सुरु समय')} {fmtTime(shift.since)}
                      </p>
                    )}
                  </div>
                  <Button variant="danger" size="sm" onClick={() => setConfirmEnd(true)}>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    {tr('End shift', 'सिफ्ट अन्त्य')}
                  </Button>
                </div>
              </Card>

              {/* Upcoming assigned trips */}
              <div>
                <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  {tr('Assigned upcoming trips', 'तोकिएका आगामी यात्राहरू')} ({trips.length})
                </h2>

                {trips.length === 0 ? (
                  <Card>
                    <EmptyState
                      icon={<Ticket className="h-7 w-7" />}
                      title={tr('No upcoming trips', 'कुनै आगामी यात्रा छैन')}
                      message={tr('Check all trips or wait for your operator to assign one.', 'सबै यात्राहरू हेर्नुहोस् वा अपरेटरले तोक्ने प्रतीक्षा गर्नुहोस्।')}
                    />
                  </Card>
                ) : (
                  <div className="space-y-2.5">
                    {trips.map((trip) => {
                      const route = cols.routes.get(trip.routeId);
                      return (
                        <Link key={trip.id} to={`/driver/trips/${trip.id}`} className="card block p-4 transition hover:border-primary/40">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <Badge tone={statusTone(trip.status)}>{trip.status}</Badge>
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                  {fmtTime(trip.departure)} – {fmtTime(trip.arrival)}
                                </span>
                              </div>
                              <p className="mt-1.5 truncate text-sm font-extrabold text-slate-900 dark:text-white">
                                {lang === 'ne' ? (route?.nameNe ?? route?.name) : (route?.name ?? trip.routeId)}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {trip.seatsTaken.length}/{trip.seatsTotal} {tr('seats', 'सिट')} · {npr(trip.fare, lang)}
                              </p>
                            </div>
                            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        }
      </QueryView>

      <ConfirmModal
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        onConfirm={handleEnd}
        loading={busy}
        danger
        title={tr('End shift?', 'सिफ्ट अन्त्य गर्ने हो?')}
        message={tr('Are you sure you want to end your current shift and go off duty?', 'के तपाईं हालको सिफ्ट अन्त्य गरेर ड्युटीबाट बाहिर जान चाहनुहुन्छ?')}
        confirmLabel={tr('End shift', 'सिफ्ट अन्त्य गर्नुहोस्')}
      />
    </div>
  );
}
