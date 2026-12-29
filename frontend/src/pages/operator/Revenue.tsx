import { useMemo, useState } from 'react';
import { Banknote, Download, TrendingUp, Users, Wallet } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { operatorStats } from '@/services/adminService';
import { listExpenses } from '@/services/vehicleService';
import { paymentMix, ridershipDaily, ridershipMonthly, routeRevenue } from '@/mocks/analytics';
import { exportCsv } from '@/utils/csvExport';
import { cn, npr } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import KpiCard from '@/components/admin/KpiCard';
import QueryView from '@/components/common/QueryView';

export default function Revenue() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const [range, setRange] = useState<'7d' | '30d'>('7d');

  const q = useQuery(async () => {
    const [stats, expenses] = await Promise.all([operatorStats(user.id), listExpenses()]);
    return { stats, expenses };
  }, [user.id]);

  const dailySeries = useMemo(() => {
    if (range === '7d') return ridershipDaily;
    return Array.from({ length: 30 }, (_, i) => {
      const base = ridershipDaily[i % ridershipDaily.length];
      const factor = 0.88 + ((i * 7) % 25) / 100;
      return {
        day: `D${i + 1}`,
        riders: Math.round(base.riders * factor),
        revenue: Math.round(base.revenue * factor),
      };
    });
  }, [range]);

  const totalRev = useMemo(() => dailySeries.reduce((s, d) => s + d.revenue, 0), [dailySeries]);
  const totalRiders = useMemo(() => dailySeries.reduce((s, d) => s + d.riders, 0), [dailySeries]);

  const handleExport = () => {
    exportCsv(
      `operator-revenue-${range}`,
      dailySeries.map((d) => ({ Period: d.day, Riders: d.riders, RevenueNPR: d.revenue })),
    );
    toast.success(tr('Revenue CSV exported', 'आम्दानी CSV डाउनलोड भयो'));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Revenue & analytics', 'आम्दानी र विश्लेषण')}
        subtitle={tr('दैनिक, मासिक र रुट अनुसार आम्दानी', 'Daily collections, route performance and expense comparison')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-white/5" role="group" aria-label={tr('Date range', 'अवधि')}>
              {(['7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-bold transition',
                    range === r ? 'bg-white text-primary shadow-sm dark:bg-navy-600 dark:text-white' : 'text-slate-500 dark:text-slate-400',
                  )}
                >
                  {r === '7d' ? tr('7 days', '७ दिन') : tr('30 days', '३० दिन')}
                </button>
              ))}
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4" /> {tr('Export CSV', 'CSV निर्यात')}
            </Button>
          </div>
        }
      />

      <QueryView q={q}>
        {({ stats, expenses }) => {
          const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
          const netProfit = totalRev - totalExpenses;
          const revVsExp = [
            { name: tr('Revenue', 'आम्दानी'), amount: totalRev, fill: '#16A34A' },
            { name: tr('Expenses', 'खर्च'), amount: totalExpenses, fill: '#DC143C' },
            { name: tr('Net', 'खुद नाफा'), amount: Math.max(0, netProfit), fill: '#003893' },
          ];

          return (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard label={tr(`Revenue (${range})`, `आम्दानी (${range})`)} value={npr(totalRev, lang)} trend={8.4} icon={<Banknote className="h-5 w-5" />} tone="success" />
                <KpiCard label={tr('Today collections', 'आजको आम्दानी')} value={npr(stats.revenueToday, lang)} icon={<TrendingUp className="h-5 w-5" />} tone="primary" />
                <KpiCard label={tr('Expenses (month)', 'मासिक खर्च')} value={npr(totalExpenses, lang)} icon={<Wallet className="h-5 w-5" />} tone="danger" />
                <KpiCard label={tr(`Riders (${range})`, `यात्रु (${range})`)} value={totalRiders.toLocaleString()} icon={<Users className="h-5 w-5" />} tone="secondary" />
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <Card title={tr('Daily revenue', 'दैनिक आम्दानी')} className="lg:col-span-2">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailySeries}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#DC143C" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#DC143C" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="currentColor" strokeOpacity={0.1} strokeDasharray="3 3" />
                        <XAxis dataKey="day" stroke="currentColor" tick={{ fontSize: 11 }} />
                        <YAxis stroke="currentColor" tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: number) => npr(v, lang)} />
                        <Area type="monotone" dataKey="revenue" stroke="#DC143C" strokeWidth={2.5} fill="url(#revGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title={tr('Payment mix', 'भुक्तानी माध्यम')}>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={paymentMix} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
                          {paymentMix.map((p) => (
                            <Cell key={p.name} fill={p.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v: number) => `${v}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {paymentMix.map((p) => (
                      <div key={p.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                          {p.name}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">{p.value}%</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <Card title={tr('Monthly revenue (Lakh NPR)', 'मासिक आम्दानी (लाखमा)')}>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ridershipMonthly}>
                        <CartesianGrid stroke="currentColor" strokeOpacity={0.1} strokeDasharray="3 3" />
                        <XAxis dataKey="month" stroke="currentColor" tick={{ fontSize: 10 }} />
                        <YAxis stroke="currentColor" tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#003893" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title={tr('Revenue by route', 'रुट अनुसार आम्दानी')}>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={routeRevenue} layout="vertical" margin={{ left: 10 }}>
                        <CartesianGrid stroke="currentColor" strokeOpacity={0.1} strokeDasharray="3 3" />
                        <XAxis type="number" stroke="currentColor" tick={{ fontSize: 10 }} />
                        <YAxis type="category" dataKey="route" width={110} stroke="currentColor" tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v: number) => npr(v, lang)} />
                        <Bar dataKey="revenue" fill="#F4A300" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title={tr('Revenue vs expenses', 'आम्दानी र खर्च तुलना')}>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revVsExp}>
                        <CartesianGrid stroke="currentColor" strokeOpacity={0.1} strokeDasharray="3 3" />
                        <XAxis dataKey="name" stroke="currentColor" tick={{ fontSize: 11 }} />
                        <YAxis stroke="currentColor" tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: number) => npr(v, lang)} />
                        <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                          {revVsExp.map((entry) => (
                            <Cell key={entry.name} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
