import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, ChevronRight, Navigation, Route, ShieldAlert, Star, Ticket, Users, Banknote, Bus } from 'lucide-react';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import ShiftToggle from '@/components/driver/ShiftToggle';
import NoVehicleState from '@/components/driver/NoVehicleState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import * as vehicleService from '@/services/vehicleService';
import * as notificationService from '@/services/notificationService';
import { toast } from '@/store/notificationStore';
import { fmtTime, npr, timeAgo } from '@/utils/format';

export default function Dashboard() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const [shiftBusy, setShiftBusy] = useState(false);

  const q = useQuery(async () => {
    const [vehicles, earnings, upcoming, docs, notifications] = await Promise.all([
      vehicleService.listVehicles({ driverId: user.id }),
      tripService.driverEarnings(user.id),
      tripService.listTrips({ driverId: user.id, upcomingOnly: true }),
      vehicleService.driverDocs(user.id),
      notificationService.listNotifications(user),
    ]);
    const shift = tripService.getShift(user.id);
    return { vehicle: vehicles[0], earnings, upcoming, docs, notifications, shift };
  }, [user.id]);

  const handleToggleShift = async () => {
    const active = q.data?.shift.active ?? false;
    setShiftBusy(true);
    try {
      if (active) {
        await tripService.endShift(user.id);
        toast.success(
          tr('Shift ended', 'सिफ्ट अन्त्य भयो'),
          tr(
            `Summary: ${q.data?.earnings.trips ?? 0} trips · ${npr(q.data?.earnings.today ?? 0, lang)}`,
            `सारांश: ${q.data?.earnings.trips ?? 0} यात्रा · ${npr(q.data?.earnings.today ?? 0, lang)}`,
          ),
        );
        q.reload();
      } else {
        await tripService.startShift(user.id);
        toast.success(tr('Shift started', 'सिफ्ट सुरु भयो'));
        nav('/driver/shift');
      }
    } finally {
      setShiftBusy(false);
    }
  };

  const displayName = lang === 'ne' ? (user.nameNe ?? user.name) : user.name;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          नमस्ते, {displayName}
        </h1>
        <p className="subtle text-xs">
          {tr('Have a safe and smooth drive today', 'आजको यात्रा सुरक्षित र सहज रहोस्')}
        </p>
      </div>

      <QueryView q={q} skeleton={<SkeletonCards count={4} />}>
        {({ vehicle, earnings, upcoming, docs, notifications, shift }) => {
          const expiringDocs = docs.filter((d) => d.daysLeft < 30);
          const nextTrip = upcoming.find((t) => t.status === 'ongoing') ?? upcoming[0];
          const nextRoute = nextTrip ? cols.routes.get(nextTrip.routeId) : undefined;

          return (
            <div className="space-y-4">
              {/* Document expiry alert banner */}
              {expiringDocs.length > 0 && (
                <Link
                  to="/driver/documents"
                  className="flex items-center gap-3 rounded-2xl border border-warning/40 bg-warning/15 p-3.5 text-amber-900 transition hover:bg-warning/20 dark:text-amber-200"
                >
                  <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold">
                      {tr(
                        `${expiringDocs.length} document(s) expiring soon or expired`,
                        `${expiringDocs.length} कागजातको म्याद सकिन लागेको वा सकिएको छ`,
                      )}
                    </p>
                    <p className="truncate text-[11px] opacity-80">
                      {expiringDocs.map((d) => d.name).join(' · ')}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </Link>
              )}

              {/* Big ShiftToggle */}
              <ShiftToggle
                active={shift.active}
                since={shift.since}
                loading={shiftBusy}
                onToggle={handleToggleShift}
              />

              {/* Today's stats */}
              <div className="grid grid-cols-3 gap-2.5">
                <Card padded={false} className="p-3 text-center">
                  <Ticket className="mx-auto h-4 w-4 text-primary" />
                  <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {earnings.trips}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {tr('Trips', 'यात्रा')}
                  </p>
                </Card>
                <Card padded={false} className="p-3 text-center">
                  <Users className="mx-auto h-4 w-4 text-secondary" />
                  <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {earnings.passengers}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {tr('Passengers', 'यात्रु')}
                  </p>
                </Card>
                <Card padded={false} className="p-3 text-center">
                  <Banknote className="mx-auto h-4 w-4 text-success" />
                  <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {npr(earnings.today, lang)}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {tr('Earned', 'आम्दानी')}
                  </p>
                </Card>
              </div>

              {/* Assigned vehicle card or NoVehicleState */}
              {!vehicle ? (
                <Card padded={false}>
                  <NoVehicleState />
                </Card>
              ) : (
                <Card className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone(vehicle.status)} dot>{vehicle.status}</Badge>
                        <span className="text-xs font-semibold uppercase text-slate-400">{vehicle.type}</span>
                      </div>
                      <p className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">{vehicle.plate}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tr('Onboard load', 'यात्रु संख्या')}: <strong className="text-slate-800 dark:text-slate-200">{vehicle.load} / {vehicle.capacity}</strong>
                      </p>
                    </div>
                    <VehicleIcon type={vehicle.type} className="h-14 w-auto shrink-0" />
                  </div>
                </Card>
              )}

              {/* Next trip card */}
              <Card
                title={tr('Next trip', 'अर्को यात्रा')}
                action={
                  <Link to="/driver/trips" className="text-xs font-bold text-primary hover:underline">
                    {tr('All trips', 'सबै यात्रा')}
                  </Link>
                }
              >
                {nextTrip ? (
                  <Link
                    to={`/driver/trips/${nextTrip.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone(nextTrip.status)}>{nextTrip.status}</Badge>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {fmtTime(nextTrip.departure)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                        {lang === 'ne' ? (nextRoute?.nameNe ?? nextRoute?.name) : (nextRoute?.name ?? nextTrip.routeId)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {nextTrip.seatsTaken.length}/{nextTrip.seatsTotal} {tr('seats', 'सिट')} · {npr(nextTrip.fare, lang)}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <Bus className="h-5 w-5 shrink-0 text-slate-400" />
                    <span>{tr('No upcoming trips scheduled right now.', 'अहिले कुनै आगामी यात्रा तालिकामा छैन।')}</span>
                  </div>
                )}
              </Card>

              {/* Quick links */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  {tr('Quick actions', 'द्रुत सेवा')}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <Link
                    to="/driver/sos"
                    className="card flex flex-col items-center gap-1.5 p-3 text-center transition hover:border-danger/40"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger/10 text-danger">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">SOS</span>
                  </Link>
                  <Link
                    to="/driver/rating"
                    className="card flex flex-col items-center gap-1.5 p-3 text-center transition hover:border-accent/50"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-amber-700 dark:text-accent">
                      <Star className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{tr('Rating', 'रेटिङ')}</span>
                  </Link>
                  <Link
                    to="/driver/route"
                    className="card flex flex-col items-center gap-1.5 p-3 text-center transition hover:border-primary/40"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Route className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{tr('Route', 'रुट')}</span>
                  </Link>
                  <Link
                    to="/driver/location"
                    className="card flex flex-col items-center gap-1.5 p-3 text-center transition hover:border-secondary/40"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/10 text-secondary dark:text-blue-300">
                      <Navigation className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{tr('GPS', 'GPS')}</span>
                  </Link>
                </div>
              </div>

              {/* Announcements / notifications */}
              <Card title={tr('Announcements & alerts', 'सूचना र अलर्ट')}>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tr('No announcements yet.', 'अहिले कुनै सूचना छैन।')}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5 dark:bg-white/5"
                      >
                        <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                            <span className="shrink-0 text-[10px] text-slate-400">{timeAgo(n.createdAt)}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
