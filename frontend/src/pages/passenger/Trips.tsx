import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Ticket, RotateCcw, ChevronRight, MapPin } from 'lucide-react';
import Tabs from '@/components/common/Tabs';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as bookingService from '@/services/bookingService';
import { fmtDateTime, npr } from '@/utils/format';

export default function Trips() {
  const user = useCurrentUser();
  const { lang, tr } = useT();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const q = useQuery(() => bookingService.listBookings({ userId: user.id }), [user.id]);

  const grouped = useMemo(() => {
    const list = q.data ?? [];
    return {
      upcoming: list.filter((b) => b.booking.status === 'confirmed' || b.booking.status === 'flagged'),
      completed: list.filter((b) => b.booking.status === 'completed'),
      cancelled: list.filter((b) => b.booking.status === 'cancelled'),
    };
  }, [q.data]);

  const items = grouped[tab];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('My Trips', 'मेरो यात्राहरू')}</h1>
        <p className="subtle mt-0.5 text-xs">{tr('Your upcoming, completed and cancelled bookings', 'आगामी, सम्पन्न र रद्द गरिएका बुकिङहरू')}</p>
      </div>

      <Tabs
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'upcoming', label: tr('Upcoming', 'आगामी'), badge: grouped.upcoming.length },
          { id: 'completed', label: tr('Completed', 'सम्पन्न'), badge: grouped.completed.length },
          { id: 'cancelled', label: tr('Cancelled', 'रद्द'), badge: grouped.cancelled.length },
        ]}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {() => {
          if (!items.length) {
            return (
              <EmptyState
                icon={<Ticket className="h-7 w-7" />}
                title={tr('No trips in this tab', 'यो ट्याबमा कुनै यात्रा छैन')}
                message={tr('Search routes and book a seat to see your trips here.', 'रुट खोज्नुहोस् र सिट बुक गर्नुहोस्।')}
                action={
                  <Link to="/app/search">
                    <Button size="sm">{tr('Find a ride', 'गाडी खोज्नुहोस्')}</Button>
                  </Link>
                }
              />
            );
          }

          return (
            <div className="space-y-3">
              {items.map(({ booking, trip, route, from, to }) => (
                <Card key={booking.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                        {lang === 'ne' ? route?.nameNe ?? route?.name : route?.name ?? tr('Transit Trip', 'यात्रा')}
                      </h2>
                      {from && to && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3 w-3 text-primary" aria-hidden />
                          {lang === 'ne' ? from.nameNe : from.name} → {lang === 'ne' ? to.nameNe : to.name}
                        </p>
                      )}
                    </div>
                    <Badge tone={statusTone(booking.status)} dot>
                      {booking.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                      {fmtDateTime(trip?.departure ?? booking.createdAt)}
                    </span>
                    <span className="font-semibold">
                      {tr('Seats:', 'सिट:')} {booking.seats.join(', ')}
                    </span>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {npr(booking.total, lang)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-black/5 pt-2.5 dark:border-white/10">
                    <Link to={`/app/ticket/${booking.ticketId}`} className="flex-1">
                      <Button full size="sm" variant="outline">
                        <Ticket className="h-3.5 w-3.5" aria-hidden />
                        {tr('Ticket', 'टिकट')}
                      </Button>
                    </Link>
                    <Link to={`/app/trips/${booking.id}`} className="flex-1">
                      <Button full size="sm" variant="secondary">
                        {tr('Details', 'विवरण')}
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                      </Button>
                    </Link>
                    {route && (
                      <Link to={`/app/route/${route.id}`}>
                        <Button size="sm" variant="ghost" aria-label={tr('Rebook', 'फेरि बुक')}>
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                          {tr('Rebook', 'फेरि')}
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
