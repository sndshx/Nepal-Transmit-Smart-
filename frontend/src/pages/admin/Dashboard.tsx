import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, Bus, CheckCircle2, CreditCard, FileWarning, ShieldAlert, Ticket, Users, ArrowRight, Activity,
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import { SkeletonCards } from '@/components/common/Skeleton';
import KpiCard from '@/components/admin/KpiCard';
import LiveMap from '@/components/map/LiveMap';
import { useQuery } from '@/services/db';
import { adminStats, listAudit } from '@/services/adminService';
import { listRoutes } from '@/services/routeService';
import { useLiveVehicles } from '@/store/fleetStore';
import { useRealtime } from '@/hooks/useRealtime';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { npr, timeAgo } from '@/utils/format';

export default function Dashboard() {
  const { tr, lang } = useT();
  const statsQ = useQuery(() => adminStats(), []);
  const auditQ = useQuery(() => listAudit(), []);
  const routesQ = useQuery(() => listRoutes(), []);
  const liveVehicles = useLiveVehicles();
  const [sosBanner, setSosBanner] = useState<{ id?: string; message?: string; at: string } | null>(null);

  useRealtime('sos:alert', (payload) => {
    const p = payload as { id?: string; message?: string } | undefined;
    setSosBanner({ id: p?.id, message: p?.message ?? tr('New SOS emergency alert triggered!', 'नयाँ SOS आपतकालीन अलर्ट आयो!'), at: new Date().toISOString() });
    toast.error(tr('SOS Alert!', 'SOS अलर्ट!'), p?.message ?? tr('Immediate attention required', 'तुरुन्त ध्यान दिन आवश्यक छ'));
  });

  const routeIds = (routesQ.data ?? []).map((r) => r.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Admin Dashboard', 'प्रशासक ड्यासबोर्ड')}
        subtitle={tr('प्रणाली अवलोकन · Real-time Nepal Transit command center', 'प्रणाली अवलोकन · वास्तविक समय यातायात कमाण्ड सेन्टर')}
        actions={
          <Link to="/admin/analytics">
            <Button variant="outline" size="sm">
              <Activity className="h-4 w-4" />{tr('Deep Analytics', 'गहिरो विश्लेषण')}
            </Button>
          </Link>
        }
      />

      {sosBanner && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-danger">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 animate-pulse" />
            <div>
              <p className="text-sm font-extrabold">{tr('Live SOS Alert Received', 'लाइभ SOS अलर्ट प्राप्त भयो')}</p>
              <p className="text-xs opacity-90">{sosBanner.message}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/sos"><Button variant="danger" size="sm">{tr('Open SOS', 'SOS हेर्नुहोस्')}</Button></Link>
            <Button variant="ghost" size="sm" onClick={() => setSosBanner(null)}>{tr('Dismiss', 'हटाउनुहोस्')}</Button>
          </div>
        </div>
      )}

      <QueryView q={statsQ} skeleton={<SkeletonCards count={4} />}>
        {(s) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard label={tr('Total Users', 'कुल प्रयोगकर्ता')} value={s.users} icon={<Users className="h-5 w-5" />} trend={12} hint={tr('vs last month', 'गत महिनाभन्दा')} tone="primary" />
              <KpiCard label={tr('Active Vehicles', 'सक्रिय सवारी')} value={`${s.activeVehicles} / ${s.vehicles}`} icon={<Bus className="h-5 w-5" />} trend={4} hint={tr('online now', 'अहिले अनलाइन')} tone="secondary" />
              <KpiCard label={tr('Total Bookings', 'कुल बुकिङ')} value={s.bookings.toLocaleString()} icon={<Ticket className="h-5 w-5" />} trend={9} hint={tr('this month', 'यो महिना')} tone="accent" />
              <KpiCard label={tr('Total Revenue', 'कुल राजस्व')} value={npr(s.revenue, lang)} icon={<CreditCard className="h-5 w-5" />} trend={14} hint={tr('gross', 'कुल')} tone="success" />
              <KpiCard label={tr('Open Complaints', 'खुला गुनासो')} value={s.openComplaints} icon={<FileWarning className="h-5 w-5" />} tone={s.openComplaints > 0 ? 'danger' : 'success'} hint={tr('needs review', 'समीक्षा आवश्यक')} />
              <KpiCard label={tr('Active SOS', 'सक्रिय SOS')} value={s.activeSos} icon={<ShieldAlert className="h-5 w-5" />} tone={s.activeSos > 0 ? 'danger' : 'success'} hint={tr('live alerts', 'लाइभ अलर्ट')} />
              <KpiCard label={tr('Pending Verifications', 'बाँकी प्रमाणीकरण')} value={s.pendingVerifications} icon={<CheckCircle2 className="h-5 w-5" />} tone="accent" hint={tr('drivers & operators', 'चालक र सञ्चालक')} />
              <KpiCard label={tr('Flagged Bookings', 'शंकास्पद बुकिङ')} value={s.flagged} icon={<AlertTriangle className="h-5 w-5" />} tone={s.flagged > 0 ? 'danger' : 'success'} hint={tr('fraud check', 'ठगी जाँच')} />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card title={tr('Daily Ridership', 'दैनिक यात्रु संख्या')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={s.daily}>
                      <defs>
                        <linearGradient id="ridersGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#DC143C" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#DC143C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                      <XAxis dataKey="day" stroke="currentColor" fontSize={12} />
                      <YAxis stroke="currentColor" fontSize={12} />
                      <Tooltip />
                      <Area type="monotone" dataKey="riders" stroke="#DC143C" strokeWidth={2.5} fill="url(#ridersGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title={tr('Monthly Revenue (NPR Lakhs)', 'मासिक राजस्व (लाख रू)')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={s.monthly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                      <XAxis dataKey="month" stroke="currentColor" fontSize={12} />
                      <YAxis stroke="currentColor" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#003893" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title={tr('Payment Mix', 'भुक्तानी माध्यम')}>
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div className="h-56 w-full sm:w-1/2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={s.paymentMix} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={4}>
                          {s.paymentMix.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-full space-y-2 sm:w-1/2">
                    {s.paymentMix.map((p) => (
                      <div key={p.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-white/5">
                        <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.color }} />
                          {p.name}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">{p.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card title={tr('Revenue by Route', 'रुट अनुसार राजस्व')}>
                <div className="h-64 w-full text-slate-500 dark:text-slate-400">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={s.routeRevenue} layout="vertical" margin={{ left: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                      <XAxis type="number" stroke="currentColor" fontSize={11} />
                      <YAxis type="category" dataKey="route" width={125} stroke="currentColor" fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#F4A300" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <Card
                className="lg:col-span-2"
                title={tr('Live Fleet Mini-Map', 'लाइभ सवारी नक्सा')}
                action={<Link to="/admin/live-map" className="text-xs font-bold text-primary hover:underline">{tr('Full Map', 'पूर्ण नक्सा')}</Link>}
              >
                <LiveMap vehicles={liveVehicles} routeIds={routeIds} height={290} />
              </Card>

              <div className="space-y-5">
                <Card title={tr('Needs Attention', 'तत्काल ध्यान दिनुपर्ने')}>
                  <div className="space-y-2.5">
                    {[
                      { to: '/admin/verification', label: tr('Pending Verifications', 'प्रमाणीकरण बाँकी'), count: s.pendingVerifications, tone: 'warning' as const },
                      { to: '/admin/sos', label: tr('Active SOS Alerts', 'सक्रिय SOS अलर्ट'), count: s.activeSos, tone: 'danger' as const },
                      { to: '/admin/fraud', label: tr('Flagged Bookings', 'शंकास्पद बुकिङ'), count: s.flagged, tone: 'danger' as const },
                      { to: '/admin/complaints', label: tr('Open Complaints', 'खुला गुनासोहरू'), count: s.openComplaints, tone: 'primary' as const },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-center justify-between rounded-xl border border-black/5 bg-slate-50 px-3.5 py-2.5 transition hover:border-primary/40 dark:border-white/10 dark:bg-white/5"
                      >
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{item.label}</span>
                        <div className="flex items-center gap-2">
                          <Badge tone={item.count > 0 ? item.tone : 'success'}>{item.count}</Badge>
                          <ArrowRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>

                <Card
                  title={tr('Recent Audit Log', 'हालका गतिविधि लग')}
                  action={<Link to="/admin/audit-logs" className="text-xs font-bold text-primary hover:underline">{tr('View all', 'सबै हेर्नुहोस्')}</Link>}
                >
                  <QueryView q={auditQ} skeleton={<SkeletonCards count={2} />}>
                    {(logs) => (
                      <div className="space-y-2.5">
                        {logs.slice(0, 5).map((log) => (
                          <div key={log.id} className="border-b border-black/5 pb-2 last:border-0 last:pb-0 dark:border-white/10">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{log.action}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{log.actor} · {timeAgo(log.at)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </QueryView>
                </Card>
              </div>
            </div>
          </>
        )}
      </QueryView>
    </div>
  );
}
