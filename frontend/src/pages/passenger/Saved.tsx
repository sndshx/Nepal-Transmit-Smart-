import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, Search, Trash2 } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { listSavedRoutes, toggleSaved } from '@/services/routeService';
import { cols } from '@/services/collections';
import { useBookingStore } from '@/store/bookingStore';
import { fmtDuration } from '@/utils/eta';
import { toast } from '@/store/notificationStore';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import { SkeletonCards } from '@/components/common/Skeleton';

const RECENT_KEY = 'nts-recent-searches';

interface RecentSearch {
  fromId: string;
  toId: string;
  at: number;
}

function readRecent(): RecentSearch[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Saved() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const draft = useBookingStore();
  const [recent, setRecent] = useState<RecentSearch[]>(readRecent);

  const savedQ = useQuery(() => listSavedRoutes(user.id), [user.id]);

  const removeSaved = async (routeId: string) => {
    await toggleSaved(user.id, routeId);
    savedQ.reload();
    toast.info(tr('Removed from saved', 'सेभबाट हटाइयो'));
  };

  const runSearch = (fromId: string, toId: string) => {
    draft.set({ fromId, toId });
    nav('/app/search');
  };

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
    toast.info(tr('Recent searches cleared', 'हालको खोजी मेटाइयो'));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {tr('Saved & Recent', 'सेभ र हालका खोजी')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tr('Quick access to your favourite routes', 'तपाईंको मनपर्ने रुटहरूमा छिटो पहुँच')}
        </p>
      </div>

      {/* Saved routes */}
      <section className="space-y-2.5">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
          <Bookmark className="h-4 w-4 text-primary" />
          {tr('Saved Routes', 'सेभ गरिएका रुट')}
        </h2>

        <QueryView q={savedQ} skeleton={<SkeletonCards count={2} />}>
          {(routes) =>
            routes.length === 0 ? (
              <EmptyState
                title={tr('No saved routes', 'कुनै रुट सेभ गरिएको छैन')}
                message={tr('Bookmark any route from Route Detail to see it here.', 'रुट विवरणबाट कुनै पनि रुट सेभ गर्नुहोस्।')}
                action={
                  <Link to="/app/search">
                    <Button size="sm">{tr('Browse routes', 'रुट हेर्नुहोस्')}</Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {routes.map((r) => (
                  <div key={r.id} className="card p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />
                          <h3 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                            {lang === 'ne' ? r.nameNe : r.name}
                          </h3>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {r.distanceKm} km · {fmtDuration(r.durationMin)}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={tr('Remove saved route', 'रुट हटाउनुहोस्')}
                        onClick={() => removeSaved(r.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Link to={`/app/route/${r.id}`}>
                        <Button size="sm" variant="outline" full>
                          {tr('Open route', 'रुट खोल्नुहोस्')}
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        full
                        onClick={() => runSearch(r.stopIds[0], r.stopIds[r.stopIds.length - 1])}
                      >
                        <Search className="h-3.5 w-3.5" />
                        {tr('Search', 'खोज्नुहोस्')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </QueryView>
      </section>

      {/* Recent searches */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            <Clock className="h-4 w-4 text-secondary dark:text-blue-400" />
            {tr('Recent Searches', 'हालका खोजीहरू')}
          </h2>
          {recent.length > 0 && (
            <button type="button" onClick={clearRecent} className="text-xs font-bold text-primary">
              {tr('Clear', 'मेटाउनुहोस्')}
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <p className="card p-4 text-center text-xs text-slate-500 dark:text-slate-400">
            {tr('Your recent From → To searches will appear here.', 'तपाईंका हालका खोजीहरू यहाँ देखिनेछन्।')}
          </p>
        ) : (
          <div className="space-y-2">
            {recent.map((item, i) => {
              const from = cols.stops.get(item.fromId);
              const to = cols.stops.get(item.toId);
              if (!from || !to) return null;
              return (
                <button
                  key={`${item.fromId}-${item.toId}-${i}`}
                  type="button"
                  onClick={() => runSearch(item.fromId, item.toId)}
                  className="card flex w-full items-center justify-between p-3.5 text-left transition hover:shadow-lift"
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {lang === 'ne' ? from.nameNe : from.name} → {lang === 'ne' ? to.nameNe : to.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
