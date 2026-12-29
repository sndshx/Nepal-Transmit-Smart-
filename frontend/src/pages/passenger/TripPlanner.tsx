import { Link } from 'react-router-dom';
import { ArrowDownUp, Bus, Clock, Footprints, Repeat, Wallet } from 'lucide-react';
import { useT } from '@/i18n';
import { useBookingStore } from '@/store/bookingStore';
import { useQuery } from '@/services/db';
import { searchTrips } from '@/services/tripService';
import { alternatives } from '@/services/aiService';
import { cols } from '@/services/collections';
import { calcFare } from '@/utils/fare';
import { fmtDuration, smartEtaMinutes } from '@/utils/eta';
import { npr } from '@/utils/format';
import { StopPicker } from '@/components/passenger/SearchCard';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { SkeletonCards } from '@/components/common/Skeleton';

interface ItineraryStep {
  kind: 'walk' | 'ride' | 'transfer';
  title: string;
  detail: string;
  minutes: number;
}

interface Plan {
  id: string;
  kind: 'direct' | 'transfer';
  totalMin: number;
  totalFare: number;
  firstRouteId: string;
  firstTripId?: string;
  steps: ItineraryStep[];
}

export default function TripPlanner() {
  const { t, tr, lang } = useT();
  const draft = useBookingStore();
  const fromId = draft.fromId || 'st-kalanki';
  const toId = draft.toId || 'st-koteshwor';

  const planQ = useQuery(async (): Promise<Plan[]> => {
    const direct = await searchTrips({ fromId, toId, passengerType: draft.passengerType });
    const plans: Plan[] = direct.slice(0, 3).map((o) => ({
      id: `direct-${o.trip.id}`,
      kind: 'direct',
      totalMin: o.minutes + 6,
      totalFare: o.fare,
      firstRouteId: o.route.id,
      firstTripId: o.trip.id,
      steps: [
        {
          kind: 'walk',
          title: tr(`Walk to ${o.fromStop?.name ?? 'stop'}`, `${o.fromStop?.nameNe ?? 'स्टप'} सम्म हिँड्नुहोस्`),
          detail: tr('3 min walk', '३ मिनेट हिँडाइ'),
          minutes: 3,
        },
        {
          kind: 'ride',
          title: lang === 'ne' ? o.route.nameNe : o.route.name,
          detail: `${o.vehicle?.type ?? o.route.vehicleType} · ${npr(o.fare, lang)}`,
          minutes: o.minutes,
        },
        {
          kind: 'walk',
          title: tr(`Arrive near ${o.toStop?.name ?? 'destination'}`, `${o.toStop?.nameNe ?? 'गन्तव्य'} पुग्नुहोस्`),
          detail: tr('3 min walk to destination', 'गन्तव्यसम्म ३ मिनेट हिँडाइ'),
          minutes: 3,
        },
      ],
    }));

    const alts = await alternatives(fromId, toId);
    alts
      .filter((a) => a.type === 'transfer' && a.routes.length >= 2)
      .slice(0, 3)
      .forEach((alt, idx) => {
        const [r1, r2] = alt.routes;
        const via = alt.viaStop ? cols.stops.get(alt.viaStop) : undefined;
        const m1 = Math.round(smartEtaMinutes(r1) * 0.55);
        const m2 = Math.round(smartEtaMinutes(r2) * 0.55);
        const f1 = calcFare(r1, { distanceKm: r1.distanceKm * 0.5, type: draft.passengerType }).perSeat;
        const f2 = calcFare(r2, { distanceKm: r2.distanceKm * 0.5, type: draft.passengerType }).perSeat;
        plans.push({
          id: `transfer-${idx}`,
          kind: 'transfer',
          totalMin: m1 + m2 + 10,
          totalFare: f1 + f2,
          firstRouteId: r1.id,
          steps: [
            { kind: 'walk', title: tr('Walk to boarding stop', 'सुरुवाती स्टपसम्म हिँड्नुहोस्'), detail: tr('3 min walk', '३ मिनेट'), minutes: 3 },
            { kind: 'ride', title: lang === 'ne' ? r1.nameNe : r1.name, detail: `${r1.vehicleType} · ${npr(f1, lang)}`, minutes: m1 },
            {
              kind: 'transfer',
              title: tr(`Transfer at ${via?.name ?? 'hub'}`, `${via?.nameNe ?? 'हब'} मा गाडी बदल्नुहोस्`),
              detail: tr('4 min walk & wait', '४ मिनेट हिँडाइ र प्रतीक्षा'),
              minutes: 4,
            },
            { kind: 'ride', title: lang === 'ne' ? r2.nameNe : r2.name, detail: `${r2.vehicleType} · ${npr(f2, lang)}`, minutes: m2 },
            { kind: 'walk', title: tr('Walk to destination', 'गन्तव्यसम्म हिँड्नुहोस्'), detail: tr('3 min walk', '३ मिनेट'), minutes: 3 },
          ],
        });
      });

    return plans;
  }, [fromId, toId, draft.passengerType, lang]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {tr('Multi-modal Trip Planner', 'बहु-साधन ट्रिप प्लानर')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tr('Step-by-step walk, microbus, tempo & bus itineraries', 'पैदल, माइक्रो, टेम्पो र बसको चरणबद्ध यात्रा')}
        </p>
      </div>

      <div className="card space-y-2.5 p-3.5">
        <StopPicker label={t('from')} value={fromId} onChange={(id) => draft.set({ fromId: id })} />
        <div className="flex justify-center">
          <button
            type="button"
            aria-label={tr('Swap stops', 'स्टप साट्नुहोस्')}
            onClick={() => draft.set({ fromId: toId, toId: fromId })}
            className="-my-1 rounded-full border border-black/10 bg-white p-1.5 text-secondary shadow-soft dark:border-white/10 dark:bg-navy-700 dark:text-blue-300"
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>
        </div>
        <StopPicker label={t('to')} value={toId} onChange={(id) => draft.set({ toId: id })} />
      </div>

      <QueryView q={planQ} skeleton={<SkeletonCards count={2} />}>
        {(plans) =>
          plans.length === 0 ? (
            <EmptyState
              title={tr('No itinerary found', 'यात्रा योजना भेटिएन')}
              message={tr('Try selecting two different stops in the valley.', 'कृपया उपत्यकाका फरक स्टपहरू छान्नुहोस्।')}
            />
          ) : (
            <div className="space-y-4">
              {plans.map((p) => (
                <div key={p.id} className="card p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Badge tone={p.kind === 'direct' ? 'success' : 'secondary'}>
                      {p.kind === 'direct' ? tr('Direct', 'सिधा') : tr('1 Transfer', '१ ट्रान्सफर')}
                    </Badge>
                    <div className="flex items-center gap-3 text-xs font-extrabold">
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {fmtDuration(p.totalMin)}
                      </span>
                      <span className="flex items-center gap-1 text-primary">
                        <Wallet className="h-3.5 w-3.5" />
                        {npr(p.totalFare, lang)}
                      </span>
                    </div>
                  </div>

                  <ol className="space-y-2.5 border-l-2 border-slate-200 pl-3.5 dark:border-white/15">
                    {p.steps.map((s, idx) => (
                      <li key={idx} className="flex items-start justify-between gap-2 text-xs">
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 text-primary">
                            {s.kind === 'walk' ? (
                              <Footprints className="h-3.5 w-3.5" />
                            ) : s.kind === 'transfer' ? (
                              <Repeat className="h-3.5 w-3.5" />
                            ) : (
                              <Bus className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{s.title}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.detail}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-semibold text-slate-400">{s.minutes}m</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-4">
                    <Link to={p.firstTripId ? `/app/book/${p.firstTripId}` : `/app/route/${p.firstRouteId}`}>
                      <Button full size="sm">
                        {tr('Book first leg', 'पहिलो चरण बुक गर्नुहोस्')}
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
