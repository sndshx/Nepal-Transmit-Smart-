import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, Square } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import EarningsCard from '@/components/driver/EarningsCard';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { kvs } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { toast } from '@/store/notificationStore';
import { fmtTime, npr } from '@/utils/format';

export default function Earnings() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const [payoutBusy, setPayoutBusy] = useState(false);
  const [shiftBusy, setShiftBusy] = useState(false);

  const q = useQuery(() => tripService.driverEarnings(user.id), [user.id]);
  const shift = tripService.getShift(user.id);

  const handlePayout = async (amount: number) => {
    setPayoutBusy(true);
    try {
      const all = kvs.prefs.get();
      const cur = all[user.id] ?? {};
      const payouts = Array.isArray(cur.payouts) ? cur.payouts : [];
      const record = { id: `po-${Date.now()}`, amount, at: new Date().toISOString() };
      kvs.prefs.set({ ...all, [user.id]: { ...cur, payouts: [record, ...payouts] } });
      toast.success(
        tr('Payout requested', 'भुक्तानी अनुरोध पठाइयो'),
        tr(`Request for ${npr(amount, lang)} recorded.`, `${npr(amount, lang)} को अनुरोध सुरक्षित गरियो।`),
      );
    } finally {
      setPayoutBusy(false);
    }
  };

  const handleEndShift = async () => {
    setShiftBusy(true);
    try {
      await tripService.endShift(user.id);
      toast.success(tr('Shift ended', 'सिफ्ट अन्त्य भयो'));
      nav('/driver/dashboard');
    } finally {
      setShiftBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Earnings', 'आम्दानी')}
        subtitle={tr('आज र यो हप्ताको कमाई विवरण', 'आज र यो हप्ताको कमाई विवरण')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {(data) => (
          <div className="space-y-4">
            <EarningsCard
              today={data.today}
              week={data.week}
              month={data.month}
              trips={data.trips}
              passengers={data.passengers}
            />

            {/* Daily earnings bar chart */}
            <Card title={tr('Daily earnings (this week)', 'दैनिक आम्दानी (यो हप्ता)')}>
              <div className="h-48 w-full text-slate-600 dark:text-slate-300">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.daily} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                    <XAxis dataKey="day" stroke="currentColor" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="currentColor" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      formatter={(v: number) => [npr(v, lang), tr('Earnings', 'आम्दानी')]}
                      contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }}
                    />
                    <Bar dataKey="amount" fill="#DC143C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Payout request */}
            <Card className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {tr('Withdraw earnings', 'रकम झिक्नुहोस्')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Transfer to your registered bank / eSewa', 'दर्ता भएको बैंक वा eSewa मा पठाउनुहोस्')}
                </p>
              </div>
              <Button variant="primary" size="sm" loading={payoutBusy} onClick={() => handlePayout(data.today || data.week)}>
                <ArrowUpRight className="h-4 w-4" />
                {tr('Request payout', 'भुक्तानी माग')}
              </Button>
            </Card>

            {/* Recent trip payouts */}
            <Card title={tr('Recent trip payouts', 'हालैका यात्रा भुक्तानी')}>
              {data.recent.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Complete a trip to see its payout here.', 'भुक्तानी हेर्न यात्रा पूरा गर्नुहोस्।')}
                </p>
              ) : (
                <div className="space-y-2">
                  {data.recent.map((r) => (
                    <div key={r.tripId} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{r.routeName || r.tripId}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{fmtTime(r.at)}</p>
                      </div>
                      <p className="shrink-0 text-sm font-extrabold text-success">+{npr(r.amount, lang)}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* End shift button */}
            {shift.active && (
              <Button variant="danger" size="lg" full loading={shiftBusy} onClick={handleEndShift}>
                <Square className="h-4 w-4 fill-current" />
                {tr('End shift', 'सिफ्ट अन्त्य गर्नुहोस्')}
              </Button>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
