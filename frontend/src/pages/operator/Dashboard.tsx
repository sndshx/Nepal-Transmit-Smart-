import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bus, Activity, Users, Calendar, Banknote, UserCheck, Receipt,
  AlertTriangle, ShieldAlert, MapPin, Sparkles, BellRing, Clock, ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import KpiCard from '@/components/admin/KpiCard';
import LiveMap from '@/components/map/LiveMap';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as adminService from '@/services/adminService';
import * as vehicleService from '@/services/vehicleService';
import * as routeService from '@/services/routeService';
import * as tripService from '@/services/tripService';
import { useLiveVehicles } from '@/store/fleetStore';
import { useRealtime } from '@/hooks/useRealtime';
import { toast } from '@/store/notificationStore';
import { ridershipDaily, routeRevenue } from '@/mocks/analytics';
import { useT } from '@/i18n';
import { npr, fmtTime, fmtDate } from '@/utils/format';
import type { SosAlert } from '@/types/sos';

const PIE_COLORS = ['#16A34A', '#F4A300', '#DC143C'];

export default function OperatorDashboard() {
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr, lang } = useT();
  const navigate = useNavigate();
  const [liveSos, setLiveSos] = useState<SosAlert[]>([]);

  const statsQ = useQuery(() => adminService.operatorStats(operatorId), [operatorId]);
  const vehiclesQ = useQuery(() => vehicleService.listVehicles({ operatorId }), [operatorId]);
  const routesQ = useQuery(() => routeService.listRoutes({ operatorId }), [operatorId]);
  const tripsQ = useQuery(() => tripService.listTrips({ operatorId, upcomingOnly: true }), [operatorId]);

  const liveVehicles = useLiveVehicles((v) => v.operatorId === operatorId);

  useRealtime('sos:alert', (alert) => {
    setLiveSos((prev) => [alert, ...prev.slice(0, 4)]);
    toast.error(tr('SOS Alert received', 'SOS अलर्ट प्राप्त भयो'), alert.message);
  });

  const routeMap = useMemo(() => new Map((routesQ.data ?? []).map((r) => [r.id, r])), [routesQ.data]);
  const vehicleMap = useMemo(() => new Map((vehiclesQ.data ?? []).map((v) => [v.id, v])), [vehiclesQ.data]);

  const statusDonut = useMemo(() => {
    const vs = vehiclesQ.data ?? [];
    const active = vs.filter((v) => v.status === 'active').length;
    const idle = vs.filter((v) => v.status === 'idle').length;
    const maint = vs.filter((v) => v.status === 'maintenance').length;
    return [
      { name: tr('Active', 'सक्रिय'), value: active },
      { name: tr('Idle', 'निष्क्रिय'), value: idle },
      { name: tr('Maintenance', 'मर्मत'), value: maint },
    ].filter((d) => d.value > 0);
  }, [vehiclesQ.data, tr]);

  const fleetAlerts = useMemo(() => {
    const now = Date.now();
    const soonMs = 30 * 864e5;
    const items: { id: string; plate: string; kind: 'insurance' | 'service'; date: string; overdue: boolean; vehicleId: string }[] = [];
    for (const v of vehiclesQ.data ?? []) {
      const insDiff = new Date(v.insuranceExpiry).getTime() - now;
      if (insDiff <= soonMs) {
        items.push({ id: `${v.id}-ins`, plate: v.plate, kind: 'insurance', date: v.insuranceExpiry, overdue: insDiff < 0, vehicleId: v.id });
      }
      const svcDiff = new Date(v.nextService).getTime() - now;
      if (svcDiff <= soonMs) {
        items.push({ id: `${v.id}-svc`, plate: v.plate, kind: 'service', date: v.nextService, overdue: svcDiff < 0, vehicleId: v.id });
      }
    }
    return items.slice(0, 6);
  }, [vehiclesQ.data]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Operator Dashboard', 'सञ्चालक ड्यासबोर्ड')}
        subtitle={tr(`Welcome back, ${user.name}`, `स्वागत छ, ${user.name}`)}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/operator/schedules">
              <Button size="sm" variant="primary">
                <Calendar className="h-4 w-4" />
                {tr('Schedules', 'तालिका')}
              </Button>
            </Link>
            <Link to="/operator/live-map">
              <Button size="sm" variant="outline">
                <MapPin className="h-4 w-4" />
                {tr('Live map', 'लाइभ नक्सा')}
              </Button>
            </Link>
            <Link to="/operator/alerts">
              <Button size="sm" variant="outline">
                <BellRing className="h-4 w-4" />
                {tr('Alerts', 'अलर्ट')}
              </Button>
            </Link>
            <Link to="/operator/ai-insights">
              <Button size="sm" variant="accent">
                <Sparkles className="h-4 w-4" />
                {tr('AI insights', 'AI इनसाइट')}
              </Button>
            </Link>
          </div>
        }
      />

      {user.status === 'pending' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <div>
            <p className="font-bold">{tr('Account pending admin approval', 'खाता व्यवस्थापकको स्वीकृतिको पर्खाइमा छ')}</p>
            <p className="text-sm opacity-90">
              {tr(
                'Your operator registration is currently under review. Some actions may be restricted until an administrator verifies your account.',
                'तपाईंको सञ्चालक दर्ता समीक्षाधीन छ। व्यवस्थापकले खाता प्रमाणित नगरेसम्म केही कार्यहरू सीमित हुन सक्छन्।',
              )}
            </p>
          </div>
        </div>
      )}

      <QueryView q={statsQ} skeleton={<SkeletonCards count={4} />}>
        {(s) => (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label={tr('Total Vehicles', 'जम्मा गाडी')} value={s.vehicles} icon={<Bus className="h-6 w-6" />} tone="primary" />
            <KpiCard label={tr('Active Fleet', 'सक्रिय गाडी')} value={s.active} icon={<Activity className="h-6 w-6" />} tone="success" hint={`${s.maintenance} ${tr('in maintenance', 'मर्मतमा')}`} />
            <KpiCard label={tr('Drivers', 'चालकहरू')} value={s.drivers} icon={<Users className="h-6 w-6" />} tone="secondary" />
            <KpiCard label={tr('Trips Today', 'आजका यात्रा')} value={s.tripsToday} icon={<Calendar className="h-6 w-6" />} tone="accent" />
            <KpiCard label={tr('Revenue Today', 'आजको आम्दानी')} value={npr(s.revenueToday, lang)} icon={<Banknote className="h-6 w-6" />} tone="success" />
            <KpiCard label={tr('Passengers Today', 'आजका यात्रु')} value={s.passengersToday} icon={<UserCheck className="h-6 w-6" />} tone="primary" />
            <KpiCard label={tr('Monthly Expenses', 'मासिक खर्च')} value={npr(s.expensesMonth, lang)} icon={<Receipt className="h-6 w-6" />} tone="danger" />
            <KpiCard label={tr('Active Routes', 'सक्रिय रुट')} value={s.routes} icon={<MapPin className="h-6 w-6" />} tone="secondary" />
          </div>
        )}
      </QueryView>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card title={tr('Revenue (Last 7 Days)', 'आम्दानी (पछिल्लो ७ दिन)')} className="lg:col-span-2">
          <div className="h-64 w-full text-slate-600 dark:text-slate-300">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ridershipDaily}>
                <defs>
                  <linearGradient id="opRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC143C" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#DC143C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.12} strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="currentColor" strokeOpacity={0.4} tick={{ fill: 'currentColor', fontSize: 12 }} />
                <YAxis stroke="currentColor" strokeOpacity={0.4} tick={{ fill: 'currentColor', fontSize: 12 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v: number) => npr(v, lang)} contentStyle={{ borderRadius: 12, border: 'none' }} />
                <Area type="monotone" dataKey="revenue" stroke="#DC143C" strokeWidth={2.5} fill="url(#opRevGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title={tr('Vehicle Status', 'गाडीको स्थिति')}>
          {statusDonut.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">{tr('No vehicles yet', 'अझै गाडी छैनन्')}</p>
          ) : (
            <div className="h-64 w-full text-slate-600 dark:text-slate-300">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDonut} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={4}>
                    {statusDonut.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 text-xs font-semibold">
                {statusDonut.map((d, i) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Route Revenue & Live Mini-Map */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title={tr('Route Revenue', 'रुट अनुसार आम्दानी')}>
          <div className="h-64 w-full text-slate-600 dark:text-slate-300">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={routeRevenue}>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.12} strokeDasharray="3 3" />
                <XAxis dataKey="route" stroke="currentColor" strokeOpacity={0.4} tick={{ fill: 'currentColor', fontSize: 11 }} />
                <YAxis stroke="currentColor" strokeOpacity={0.4} tick={{ fill: 'currentColor', fontSize: 12 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v: number) => npr(v, lang)} contentStyle={{ borderRadius: 12, border: 'none' }} />
                <Bar dataKey="revenue" fill="#003893" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title={tr('Live Fleet Mini-Map', 'लाइभ फ्लीट नक्सा')}
          action={
            <Link to="/operator/live-map" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
              {tr('Full map', 'पूरा नक्सा')} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <LiveMap
            height={256}
            vehicles={liveVehicles}
            routeIds={(routesQ.data ?? []).map((r) => r.id)}
            onVehicleClick={(v) => navigate(`/operator/vehicles/${v.id}`)}
          />
        </Card>
      </div>

      {/* Alerts & Upcoming Trips */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title={tr('Alerts & Reminders', 'अलर्ट र रिमाइन्डर')}
          action={
            <Link to="/operator/alerts" className="text-xs font-bold text-primary hover:underline">
              {tr('View all', 'सबै हेर्नुहोस्')}
            </Link>
          }
        >
          <div className="space-y-2.5">
            {liveSos.map((s) => (
              <div key={s.id} className="flex items-start gap-3 rounded-xl bg-danger/10 p-3 text-sm">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-danger">SOS: {s.userName}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{s.message}</p>
                </div>
                <Badge tone="danger">{tr('Live', 'लाइभ')}</Badge>
              </div>
            ))}
            {fleetAlerts.length === 0 && liveSos.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">{tr('No urgent alerts right now.', 'अहिले कुनै जरुरी अलर्ट छैन।')}</p>
            ) : (
              fleetAlerts.map((a) => (
                <Link
                  key={a.id}
                  to={`/operator/vehicles/${a.vehicleId}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-black/5 p-3 transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={a.overdue ? 'h-4 w-4 text-danger' : 'h-4 w-4 text-warning'} />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{a.plate}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {a.kind === 'insurance' ? tr('Insurance expiry', 'बीमा म्याद') : tr('Service due', 'सर्भिस मिति')}: {fmtDate(a.date)}
                      </p>
                    </div>
                  </div>
                  <Badge tone={a.overdue ? 'danger' : 'warning'}>
                    {a.overdue ? tr('Overdue', 'म्याद नाघेको') : tr('Due soon', 'चाँडै म्याद')}
                  </Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card
          title={tr('Upcoming Trips', 'आगामी यात्राहरू')}
          action={
            <Link to="/operator/schedules" className="text-xs font-bold text-primary hover:underline">
              {tr('Manage schedules', 'तालिका व्यवस्थापन')}
            </Link>
          }
        >
          <QueryView q={tripsQ}>
            {(trips) =>
              trips.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">{tr('No upcoming trips scheduled.', 'कुनै आगामी यात्रा तालिका छैन।')}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                      <tr className="border-b border-black/5 dark:border-white/10">
                        <th className="py-2 pr-3">{tr('Route', 'रुट')}</th>
                        <th className="py-2 pr-3">{tr('Vehicle', 'गाडी')}</th>
                        <th className="py-2 pr-3">{tr('Time', 'समय')}</th>
                        <th className="py-2">{tr('Status', 'स्थिति')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {trips.slice(0, 6).map((t) => {
                        const r = routeMap.get(t.routeId);
                        const v = vehicleMap.get(t.vehicleId);
                        return (
                          <tr key={t.id}>
                            <td className="py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200">{r ? tr(r.name, r.nameNe) : t.routeId}</td>
                            <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{v?.plate ?? t.vehicleId}</td>
                            <td className="py-2.5 pr-3 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" /> {fmtTime(t.departure)}
                              </span>
                            </td>
                            <td className="py-2.5">
                              <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            }
          </QueryView>
        </Card>
      </div>
    </div>
  );
}
