import { Lightbulb, MessageSquare, Star } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { timeAgo } from '@/utils/format';

interface FeedbackItem {
  id: string;
  passenger: string;
  rating: number;
  comment: string;
  at: string;
}

export default function Rating() {
  const user = useCurrentUser();
  const { tr } = useT();

  const q = useQuery(async () => {
    const trips = await tripService.listTrips({ driverId: user.id });
    const tripIds = new Set(trips.map((t) => t.id));
    const bookingFeedback: FeedbackItem[] = cols.bookings
      .all()
      .filter((b) => tripIds.has(b.tripId) && typeof b.rating === 'number')
      .map((b) => ({
        id: b.id,
        passenger: cols.users.get(b.userId)?.name ?? 'Passenger',
        rating: b.rating!,
        comment: b.feedback ?? tr('Clean vehicle and polite driving.', 'सफा गाडी र विनम्र व्यवहार।'),
        at: b.createdAt,
      }));

    const fallback: FeedbackItem[] = [
      { id: 'fb-m1', passenger: 'Sita Gurung', rating: 5, comment: tr('Very punctual and smooth braking around Kalanki.', 'कलंकी क्षेत्रमा समयमै र सुरक्षित ड्राइभिङ।'), at: new Date(Date.now() - 864e5).toISOString() },
      { id: 'fb-m2', passenger: 'Bikash Adhikari', rating: 5, comment: tr('Helped elderly passenger board safely.', 'वृद्ध यात्रुलाई सुरक्षित चढ्न मद्दत गर्नुभयो।'), at: new Date(Date.now() - 2 * 864e5).toISOString() },
      { id: 'fb-m3', passenger: 'Prakash Tamang', rating: 4, comment: tr('Good ride, slightly crowded at peak hour.', 'राम्रो यात्रा, पिक आवरमा अलि भीड थियो।'), at: new Date(Date.now() - 4 * 864e5).toISOString() },
    ];

    const items = [...bookingFeedback, ...fallback];
    const counts = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: items.filter((i) => i.rating === star).length,
    }));
    const avg =
      items.length > 0
        ? items.reduce((s, i) => s + i.rating, 0) / items.length
        : (user.rating ?? 4.8);

    return { items, counts, avg: Number(avg.toFixed(1)) };
  }, [user.id, user.rating]);

  const tips = [
    tr('Announce major stops clearly before arriving.', 'मुख्य स्टपमा पुग्नु अघि स्पष्ट रूपमा जानकारी दिनुहोस्।'),
    tr('Keep seat availability updated so passengers can plan.', 'यात्रुको सहजताका लागि सिट स्थिति अद्यावधिक राख्नुहोस्।'),
    tr('Smooth acceleration and braking improve comfort scores.', 'सन्तुलित गति र ब्रेकले यात्रुको सन्तुष्टि बढाउँछ।'),
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('My rating', 'मेरो रेटिङ')}
        subtitle={tr('यात्रुहरूको प्रतिक्रिया र मूल्याङ्कन', 'यात्रुहरूको प्रतिक्रिया र मूल्याङ्कन')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {({ items, counts, avg }) => (
          <div className="space-y-4">
            {/* Overall score & distribution */}
            <Card>
              <div className="flex items-center gap-5">
                <div className="text-center">
                  <p className="text-4xl font-extrabold tabular-nums text-slate-900 dark:text-white">{avg}</p>
                  <div className="mt-1 flex items-center justify-center gap-0.5 text-accent">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-3.5 w-3.5 ${n <= Math.round(avg) ? 'fill-current' : 'opacity-30'}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {items.length} {tr('reviews', 'समीक्षा')}
                  </p>
                </div>

                <div className="flex-1 space-y-1.5">
                  {counts.map((c) => {
                    const pct = items.length ? Math.round((c.count / items.length) * 100) : 0;
                    return (
                      <div key={c.star} className="flex items-center gap-2 text-xs">
                        <span className="w-6 font-bold text-slate-600 dark:text-slate-300">{c.star}★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-6 text-right text-[11px] font-semibold text-slate-400">{c.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>

            {/* Recent passenger feedback */}
            <Card title={tr('Recent passenger feedback', 'हालैका यात्रु प्रतिक्रिया')}>
              <div className="space-y-3">
                {items.map((f) => (
                  <div key={f.id} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                        <MessageSquare className="h-3.5 w-3.5 text-primary" />
                        {f.passenger}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-accent">
                        <Star className="h-3 w-3 fill-current" />
                        {f.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{f.comment}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{timeAgo(f.at)}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Tips to improve */}
            <Card title={tr('Tips to improve rating', 'रेटिङ सुधार गर्ने सुझाव')}>
              <ul className="space-y-2">
                {tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </QueryView>
    </div>
  );
}
