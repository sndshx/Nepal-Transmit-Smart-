import { useMemo, useState } from 'react';
import { Download, Flame, Repeat, TrendingUp, Users } from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Tabs from '@/components/common/Tabs';
import Badge from '@/components/common/Badge';
import KpiCard from '@/components/admin/KpiCard';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useQuery } from '@/services/db';
import { adminStats } from '@/services/adminService';
import { listVehicles } from '@/services/vehicleService';
import { hourlyDemand, ridershipDaily, ridershipMonthly, routeRevenue } from '@/mocks/analytics';
import { useT } from '@/i18n';
import { exportCsv } from '@/utils/csvExport';
import { cn, npr } from '@/utils/format';

type Period = '7d' | '30d' | '8m';

export default function Analytics() {
  const { tr, lang } = useT();
  const [period, setPeriod] = useState<Period>('7d');
  const statsQ = useQuery(() => adminStats(), []);
  const vehiclesQ = useQuery(() => listVehicles(), []);

  const userGrowth = useMemo(() => [
    { month: 'Ashwin', passengers: 1420, drivers: 84, operators: 11 },
    { month: 'Kartik', passengers: 1780, drivers: 96, operators: 14 },
    { month: 'Mangsir', passengers: 2150, drivers: 112, operators: 16 },
    { month: 'Poush', passengers: 2490, drivers: 128, operators: 19 },
  ], []);

  const peakVsOffPeak = useMemo(() => {
    const isPeak = (h: string) => {
      const hr = parseInt(h, 10);
      return (hr >= 8 && hr <= 10) || (hr >= 16 && hr <= 19);
    };
    const peak = hourlyDemand.filter((d) => isPeak(d.hour));
    const off = hourlyDemand.filter((d) => !isPeak(d.hour));
    const avg = (arr: typeof hourlyDemand) => Math.round(arr.reduce((s, x) => s + x.actual, 0) / Math.max(1, arr.length));
    return [
      { band: tr('Peak (8–10 AM, 4–7 PM)', 'व्यस्त समय (८–१०, ४–७)'), actual: avg(peak), predicted: Math.round(avg(peak) * 1.07) },
      { band: tr('Off-Peak Hours', 'सामान्य समय'), actual: avg(off), predicted: Math.round(avg(off) * 1.04) },
    ];
  }, [tr]);

  const utilisation = useMemo(() => {
    const vs = vehiclesQ.data ?? [];
    const active = vs.filter((v) => v.status === 'active');
    const avgLoad = active.length
      ? Math.round(active.reduce((s, v) => s + (v.capacity ? (v.load / v.capacity) * 100 : 0), 0) / active.length)
      : 0;
    return {
      total: vs.length,
      active: active.length,
      idle: vs.filter((v) => v.status === 'idle').length,
      maintenance: vs.filter((v) => v.status === 'maintenance').length,
      avgLoad,
    };
  }, [vehiclesQ.data]);

  const handleExport = () => {
    const rows =
      period === '8m'
        ? ridershipMonthly.map((m) => ({ Period: m.month, Riders_k: m.riders, Revenue_Lakhs: m.revenue }))
        : period === '30d'
          ? routeRevenue.map((r) => ({ Route: r.route, Riders: r.riders, Revenue_NPR: r.revenue }))
          : ridershipDaily.map((d) => ({ Day: d.day, Riders: d.riders, Revenue_NPR: d.revenue }));
    exportCsv(`nts-analytics-${period}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Analytics & Insights', 'विश्लेषण र तथ्याङ्क')}
        subtitle={tr('गहिरो यातायात विश्लेषण · Demand heat, route yield & fleet utilisation', 'गहिरो यातायात विश्लेषण · माग, रुट आम्दानी र सवारी उपयोग')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              active={period}
              onChange={(id) => setPeriod(id as Period)}
              tabs={[
                { id: '7d', label: tr('7 Days', '७ दिन') },
                { id: '30d', label: tr('30 Days', '३० दिन') },
                { id: '8m', label: tr('8 Months', '८ महिना') },
              ]}
            />
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" />{tr('Export CSV', 'CSV निर्यात')}
            </Button>
          </div>
        }
      />

      <QueryView q={statsQ} skeleton={<SkeletonCards count={4} />}>
        {() => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard label={tr('30-Day Retention', '३०-दिने निरन्तरता')} value="68.4%" icon={<Repeat className="h-5 w-5" />} trend={5.2} hint={tr('repeat riders', 'दोहोरिने यात्रु')} tone="primary" />
              <KpiCard label={tr('Monthly Pass Share', 'मासिक पास हिस्सा')} value="24%" icon={<Users className="h-5 w-5" />} trend={3.1} hint={tr('of active riders', 'सक्रिय यात्रुमा')} tone="secondary" />
              <KpiCard label={tr('Fleet Utilisation', 'सवारी उपयोग')} value={`${utilisation.active}/${utilisation.total}`} icon={<TrendingUp className="h-5 w-5" />} hint={`${utilisation.avgLoad}% ${tr('avg load', 'औसत भार')}`} tone="success" />
              <KpiCard label={tr('Peak Demand Index', 'व्यस्त समय सूचकाङ्क')} value={peakVsOffPeak[0]?.actual ?? 0} icon={<Flame className="h-5 w-5" />} hint={tr('riders / hr avg', 'औसत यात्रु / घण्टा')} tone="accent" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card title={period === '8m' ? tr('8-Month Ridership Trend', '८-महिने यात्रु प्रवृत्ति') : tr('Daily Ridership & Revenue', 'दैनिक यात्रु र राजस्व')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    {period === '8m' ? (
                      <AreaChart data={ridershipMonthly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                        <XAxis dataKey="month" stroke="currentColor" fontSize={12} />
                        <YAxis stroke="currentColor" fontSize={12} />
                        <Tooltip />
                        <Area type="monotone" dataKey="riders" stroke="#003893" fill="#003893" fillOpacity={0.2} />
                      </AreaChart>
                    ) : (
                      <AreaChart data={ridershipDaily}>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                        <XAxis dataKey="day" stroke="currentColor" fontSize={12} />
                        <YAxis stroke="currentColor" fontSize={12} />
                        <Tooltip />
                        <Area type="monotone" dataKey="riders" stroke="#DC143C" fill="#DC143C" fillOpacity={0.2} />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title={tr('Peak vs Off-Peak Comparison', 'व्यस्त बनाम सामान्य समय तुलना')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={peakVsOffPeak}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                      <XAxis dataKey="band" stroke="currentColor" fontSize={12} />
                      <YAxis stroke="currentColor" fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="actual" name={tr('Actual', 'वास्तविक')} fill="#DC143C" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="predicted" name={tr('Predicted', 'अनुमानित')} fill="#F4A300" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <Card title={tr('Ridership by Hour (Heat Strip)', 'घण्टा अनुसार यात्रु चाप')}>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
                {hourlyDemand.map((h) => {
                  const intensity = h.actual > 95 ? 'bg-primary text-white' : h.actual > 65 ? 'bg-amber-500/85 text-white' : h.actual > 35 ? 'bg-secondary/20 text-secondary dark:text-blue-200' : 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300';
                  return (
                    <div key={h.hour} className={cn('rounded-xl p-2.5 text-center transition', intensity)}>
                      <p className="text-[11px] font-bold opacity-85">{h.hour}</p>
                      <p className="text-base font-extrabold">{h.actual}</p>
                      <p className="text-[10px] opacity-75">{tr('est.', 'अनुमान')} {h.predicted}</p>
                    </div>
                  );
                })}
              </div>
            </Card>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card title={tr('User Growth', 'प्रयोगकर्ता वृद्धि')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={userGrowth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                      <XAxis dataKey="month" stroke="currentColor" fontSize={12} />
                      <YAxis stroke="currentColor" fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="passengers" name={tr('Passengers', 'यात्रु')} stroke="#DC143C" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="drivers" name={tr('Drivers', 'चालक')} stroke="#003893" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title={tr('Vehicle Utilisation Breakdown', 'सवारी साधन उपयोग विवरण')}>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-success/10 p-3">
                      <p className="text-xs font-bold text-success">{tr('Active', 'सक्रिय')}</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{utilisation.active}</p>
                    </div>
                    <div className="rounded-xl bg-warning/15 p-3">
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-400">{tr('Idle', 'निष्क्रिय')}</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{utilisation.idle}</p>
                    </div>
                    <div className="rounded-xl bg-danger/10 p-3">
                      <p className="text-xs font-bold text-danger">{tr('Maintenance', 'मर्मत')}</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{utilisation.maintenance}</p>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span>{tr('Average Live Load Factor', 'औसत लाइभ सिट भरिने दर')}</span>
                      <span>{utilisation.avgLoad}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${utilisation.avgLoad}%` }} />
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <Card title={tr('Route Performance', 'रुट कार्यसम्पादन')}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">{tr('Route', 'रुट')}</th>
                      <th className="px-4 py-3">{tr('Riders', 'यात्रु')}</th>
                      <th className="px-4 py-3">{tr('Revenue', 'राजस्व')}</th>
                      <th className="px-4 py-3">{tr('Avg Fare', 'औसत भाडा')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5">
                    {routeRevenue.map((r) => (
                      <tr key={r.route} className="hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{r.route}</td>
                        <td className="px-4 py-3">{r.riders.toLocaleString()}</td>
                        <td className="px-4 py-3 font-bold text-success">{npr(r.revenue, lang)}</td>
                        <td className="px-4 py-3"><Badge tone="secondary">{npr(Math.round(r.revenue / r.riders), lang)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </QueryView>
    </div>
  );
}
