import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Ticket } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Tabs from '@/components/common/Tabs';
import Badge, { statusTone } from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { fmtTime, npr } from '@/utils/format';

export default function Trips() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const [tab, setTab] = useState<'scheduled' | 'ongoing' | 'completed'>('scheduled');

  const q = useQuery(() => tripService.listTrips({ driverId: user.id }), [user.id]);

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('My trips', 'मेरा यात्राहरू')}
        subtitle={tr('आगामी, चालु र पूरा भएका यात्रा', 'आगामी, चालु र पूरा भएका यात्रा')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={4} />}>
        {(allTrips) => {
          const scheduled = allTrips.filter((t) => t.status === 'scheduled');
          const ongoing = allTrips.filter((t) => t.status === 'ongoing');
          const completed = allTrips.filter((t) => t.status === 'completed');
          const list = tab === 'scheduled' ? scheduled : tab === 'ongoing' ? ongoing : completed;

          return (
            <div className="space-y-3">
              <Tabs
                active={tab}
                onChange={(id) => setTab(id as typeof tab)}
                tabs={[
                  { id: 'scheduled', label: tr('Upcoming', 'आगामी'), badge: scheduled.length },
                  { id: 'ongoing', label: tr('Ongoing', 'चालु'), badge: ongoing.length },
                  { id: 'completed', label: tr('Completed', 'पूरा'), badge: completed.length },
                ]}
              />

              {list.length === 0 ? (
                <div className="card">
                  <EmptyState
                    icon={<Ticket className="h-7 w-7" />}
                    title={tr('No trips in this list', 'यो सूचीमा कुनै यात्रा छैन')}
                    message={tr('Trips assigned to you will appear here.', 'तपाईंलाई तोकिएका यात्राहरू यहाँ देखिनेछन्।')}
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  {list.map((trip) => {
                    const route = cols.routes.get(trip.routeId);
                    return (
                      <Link
                        key={trip.id}
                        to={`/driver/trips/${trip.id}`}
                        className="card block p-4 transition hover:border-primary/40"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge tone={statusTone(trip.status)}>{trip.status}</Badge>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                <Clock className="h-3.5 w-3.5" />
                                {fmtTime(trip.departure)} – {fmtTime(trip.arrival)}
                              </span>
                              {trip.delayMin > 0 && (
                                <Badge tone="warning">+{trip.delayMin}m</Badge>
                              )}
                            </div>
                            <p className="mt-1.5 truncate text-sm font-extrabold text-slate-900 dark:text-white">
                              {lang === 'ne' ? (route?.nameNe ?? route?.name) : (route?.name ?? trip.routeId)}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {trip.seatsTaken.length}/{trip.seatsTotal} {tr('seats occupied', 'सिट भरिएको')} · {npr(trip.fare, lang)}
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
          );
        }}
      </QueryView>
    </div>
  );
}
