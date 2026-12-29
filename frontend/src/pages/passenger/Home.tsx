import { Link } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Calculator,
  Compass,
  GitCompare,
  MapPin,
  Megaphone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket as TicketIcon,
  Users,
  Wallet,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useAuth';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { getWallet } from '@/services/walletService';
import { personalized, trafficReport } from '@/services/aiService';
import { listBookings } from '@/services/bookingService';
import { nearbyStops } from '@/services/routeService';
import { listAnnouncements } from '@/services/adminService';
import { useBookingStore } from '@/store/bookingStore';
import { cn, fmtDateTime, npr } from '@/utils/format';
import SearchCard from '@/components/passenger/SearchCard';
import QueryView from '@/components/common/QueryView';
import Badge from '@/components/common/Badge';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Home() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const { lat, lng } = useGeolocation();
  const draft = useBookingStore();

  const walletQ = useQuery(() => getWallet(user.id), [user.id]);
  const trafficQ = useQuery(() => trafficReport(), []);
  const recQ = useQuery(() => personalized(user.id), [user.id]);
  const bookingsQ = useQuery(() => listBookings({ userId: user.id, status: 'confirmed' }), [user.id]);
  const stopsQ = useQuery(() => nearbyStops(lat, lng, 3), [lat, lng]);
  const announcementsQ = useQuery(
    async () => (await listAnnouncements()).filter((a) => a.audience === 'all' || a.audience === 'passenger').slice(0, 3),
    [],
  );

  const firstName = user.name.split(' ')[0];
  const quickActions = [
    { to: '/app/stops', icon: MapPin, en: 'Stops', ne: 'स्टपहरू' },
    { to: '/app/fares', icon: Calculator, en: 'Fares', ne: 'भाडा' },
    { to: '/app/saved', icon: Bookmark, en: 'Saved', ne: 'सेभ गरिएको' },
    { to: '/app/trip-planner', icon: Compass, en: 'Planner', ne: 'प्लानर' },
    { to: '/app/compare', icon: GitCompare, en: 'Compare', ne: 'तुलना' },
    { to: '/app/boarding', icon: QrCode, en: 'Boarding', ne: 'बोर्डिङ' },
  ];

  const filterChips = [
    { key: 'accessible' as const, icon: Accessibility, en: 'Wheelchair', ne: 'ह्वीलचेयर' },
    { key: 'elderly' as const, icon: Users, en: 'Elderly-friendly', ne: 'ज्येष्ठ-मैत्री' },
    { key: 'womenSafe' as const, icon: ShieldCheck, en: 'Women-safe', ne: 'महिला-सुरक्षित' },
  ];

  const toggleFilter = (key: 'accessible' | 'elderly' | 'womenSafe') => {
    draft.set({ filters: { ...draft.filters, [key]: !draft.filters[key] } });
  };

  const upcoming = bookingsQ.data?.find((b) => b.trip && new Date(b.trip.departure).getTime() > Date.now() - 3600000);

  return (
    <div className="space-y-5">
      {/* Greeting + Wallet */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            नमस्ते, {firstName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tr('Where are you heading today?', 'आज कहाँ जाँदै हुनुहुन्छ?')}
          </p>
        </div>
        <Link
          to="/app/wallet"
          className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2 shadow-soft transition hover:border-primary dark:border-white/10 dark:bg-navy-700"
          aria-label={tr('Open wallet', 'वालेट खोल्नुहोस्')}
        >
          <Wallet className="h-4 w-4 text-primary" />
          <div className="text-right">
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Wallet', 'वालेट')}</span>
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              {walletQ.data ? npr(walletQ.data.balance, lang) : '—'}
            </span>
          </div>
        </Link>
      </div>

      {/* Traffic / delay banner */}
      {trafficQ.data?.banner && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="font-semibold">{trafficQ.data.banner}</p>
        </div>
      )}

      {/* Search Card */}
      <SearchCard variant="app" />

      {/* Accessibility filter chips */}
      <section aria-label={tr('Accessibility filters', 'पहुँच फिल्टर')}>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {tr('Trip preferences', 'यात्रा प्राथमिकता')}
        </p>
        <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
          {filterChips.map((f) => {
            const active = draft.filters[f.key];
            const Icon = f.icon;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFilter(f.key)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition',
                  active
                    ? 'border-primary bg-primary text-white shadow-soft'
                    : 'border-black/10 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {tr(f.en, f.ne)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick actions */}
      <section aria-label={tr('Quick actions', 'द्रुत कार्यहरू')}>
        <div className="grid grid-cols-3 gap-2.5">
          {quickActions.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.to}
                to={q.to}
                className="card flex flex-col items-center justify-center gap-1.5 p-3 text-center transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{tr(q.en, q.ne)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Upcoming ticket */}
      {upcoming && (
        <section aria-label={tr('Upcoming ticket', 'आगामी टिकट')}>
          <Link
            to={`/app/ticket/${upcoming.booking.ticketId}`}
            className="card block border-l-4 border-l-primary p-4 transition hover:shadow-lift"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TicketIcon className="h-4 w-4 text-primary" />
                <span className="text-xs font-extrabold uppercase tracking-wide text-primary">
                  {tr('Upcoming Ticket', 'आगामी टिकट')}
                </span>
              </div>
              <Badge tone="success">{tr('Confirmed', 'पुष्टि')}</Badge>
            </div>
            <h2 className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
              {upcoming.route ? (lang === 'ne' ? upcoming.route.nameNe : upcoming.route.name) : tr('Trip', 'यात्रा')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {upcoming.trip ? fmtDateTime(upcoming.trip.departure) : ''} · {tr('Seats', 'सिट')}{' '}
              {upcoming.booking.seats.join(', ')}
            </p>
          </Link>
        </section>
      )}

      {/* Personalized recommendations */}
      <section aria-label={tr('Recommended for you', 'तपाईंको लागि सिफारिस')}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-accent" />
            {tr('For you', 'तपाईंको लागि')}
          </h2>
          <Link to="/app/search" className="text-xs font-bold text-primary">
            {tr('Explore', 'हेर्नुहोस्')}
          </Link>
        </div>
        <QueryView q={recQ} skeleton={<SkeletonCards count={2} />}>
          {(list) => (
            <div className="space-y-2.5">
              {list.map(({ route, reason }) => (
                <Link
                  key={route.id}
                  to={`/app/route/${route.id}`}
                  className="card flex items-center justify-between gap-3 p-3.5 transition hover:shadow-lift"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: route.color }} />
                      <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {lang === 'ne' ? route.nameNe : route.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{reason}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </QueryView>
      </section>

      {/* Nearby stops preview */}
      <section aria-label={tr('Nearby stops', 'नजिकका स्टपहरू')}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {tr('Nearby stops', 'नजिकका स्टपहरू')}
          </h2>
          <Link to="/app/stops" className="text-xs font-bold text-primary">
            {tr('View all', 'सबै हेर्नुहोस्')}
          </Link>
        </div>
        <QueryView q={stopsQ} skeleton={<SkeletonCards count={2} />}>
          {(stops) => (
            <div className="grid grid-cols-1 gap-2">
              {stops.map((s) => (
                <Link
                  key={s.id}
                  to="/app/stops"
                  className="card flex items-center justify-between p-3 transition hover:shadow-lift"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'ne' ? s.nameNe : s.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.routes.length} {tr('routes', 'रुट')} · {s.distanceKm.toFixed(1)} km
                    </p>
                  </div>
                  {s.accessible && (
                    <Badge tone="secondary">
                      <Accessibility className="h-3 w-3" />
                    </Badge>
                  )}
                </Link>
              ))}
            </div>
          )}
        </QueryView>
      </section>

      {/* Announcements */}
      {announcementsQ.data && announcementsQ.data.length > 0 && (
        <section aria-label={tr('Announcements', 'सूचनाहरू')}>
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            <Megaphone className="h-4 w-4 text-secondary dark:text-blue-400" />
            {tr('Announcements', 'सूचनाहरू')}
          </h2>
          <div className="space-y-2">
            {announcementsQ.data.map((a) => (
              <div key={a.id} className="card p-3.5">
                <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">{a.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
