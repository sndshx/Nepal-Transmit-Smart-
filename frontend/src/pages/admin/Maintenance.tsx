import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, Play, Search, Wrench } from 'lucide-react';
import KpiCard from '@/components/admin/KpiCard';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import Select from '@/components/common/Select';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { logAudit } from '@/services/adminService';
import { cols, type MaintenanceJob } from '@/services/collections';
import { useQuery } from '@/services/db';
import { listMaintenance, saveMaintenance } from '@/services/vehicleService';
import { toast } from '@/store/notificationStore';
import { fmtDate, npr } from '@/utils/format';

export default function Maintenance() {
  const { tr, lang } = useT();
  const actor = useCurrentUser().name;
  const q = useQuery(() => listMaintenance(), []);
  const [statusFilter, setStatusFilter] = useState<'all' | MaintenanceJob['status']>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const soonIso = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

  const complianceAlerts = useMemo(() => {
    return cols.vehicles.all().filter((v) => v.nextService <= soonIso || v.insuranceExpiry <= soonIso);
  }, [soonIso]);

  const updateStatus = async (job: MaintenanceJob, status: MaintenanceJob['status']) => {
    setBusyId(job.id);
    try {
      await saveMaintenance({ ...job, status });
      logAudit(actor, `Maintenance ${job.id} (${job.title}) → ${status}`);
      toast.success(
        status === 'in_progress'
          ? tr('Maintenance job started', 'मर्मत कार्य सुरु भयो')
          : tr('Maintenance marked done', 'मर्मत सम्पन्न भयो'),
      );
    } catch (e) {
      toast.error(tr('Update failed', 'अपडेट असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Fleet Maintenance', 'सवारी मर्मत व्यवस्थापन')}
        subtitle={tr('मर्मत कार्य, सेवा म्याद र बीमा नवीकरण निगरानी', 'मर्मत कार्य, सेवा म्याद र बीमा नवीकरण निगरानी')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={4} />}>
        {(jobs) => {
          const filtered = jobs.filter((j) => {
            if (statusFilter !== 'all' && j.status !== statusFilter) return false;
            if (!search.trim()) return true;
            const plate = cols.vehicles.get(j.vehicleId)?.plate ?? '';
            const s = search.trim().toLowerCase();
            return j.title.toLowerCase().includes(s) || plate.toLowerCase().includes(s);
          });

          const totalCost = jobs.reduce((s, j) => s + j.cost, 0);
          const inProgress = jobs.filter((j) => j.status === 'in_progress').length;
          const scheduled = jobs.filter((j) => j.status === 'scheduled').length;

          const chartData = [
            { name: tr('Scheduled', 'तालिकाबद्ध'), cost: jobs.filter((j) => j.status === 'scheduled').reduce((s, j) => s + j.cost, 0) },
            { name: tr('In progress', 'जारी'), cost: jobs.filter((j) => j.status === 'in_progress').reduce((s, j) => s + j.cost, 0) },
            { name: tr('Done', 'सम्पन्न'), cost: jobs.filter((j) => j.status === 'done').reduce((s, j) => s + j.cost, 0) },
          ];

          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard label={tr('Total jobs', 'जम्मा कार्य')} value={jobs.length} icon={<Wrench className="h-5 w-5" />} tone="primary" />
                <KpiCard label={tr('In progress', 'मर्मत जारी')} value={inProgress} icon={<Clock className="h-5 w-5" />} tone="accent" />
                <KpiCard label={tr('Scheduled', 'तालिकाबद्ध')} value={scheduled} icon={<CheckCircle2 className="h-5 w-5" />} tone="secondary" />
                <KpiCard label={tr('Total cost', 'जम्मा खर्च')} value={npr(totalCost, lang)} icon={<Wrench className="h-5 w-5" />} tone="success" />
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <Card title={tr('Maintenance jobs', 'मर्मत कार्य सूची')}>
                    <div className="mb-4 flex flex-wrap gap-3">
                      <div className="relative min-w-[200px] flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                        <input
                          aria-label={tr('Search jobs', 'मर्मत खोज्नुहोस्')}
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder={tr('Search plate or job title…', 'गाडी नम्बर वा कार्य खोज्नुहोस्…')}
                          className="input-base pl-9"
                        />
                      </div>
                      <div className="w-44">
                        <Select
                          aria-label={tr('Filter by status', 'स्थिति छान्नुहोस्')}
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value as 'all' | MaintenanceJob['status'])}
                          options={[
                            { value: 'all', label: tr('All statuses', 'सबै स्थिति') },
                            { value: 'scheduled', label: tr('Scheduled', 'तालिकाबद्ध') },
                            { value: 'in_progress', label: tr('In progress', 'जारी') },
                            { value: 'done', label: tr('Done', 'सम्पन्न') },
                          ]}
                        />
                      </div>
                    </div>

                    {filtered.length === 0 ? (
                      <EmptyState title={tr('No maintenance jobs', 'कुनै मर्मत कार्य छैन')} message={tr('Try another filter.', 'अर्को फिल्टर प्रयास गर्नुहोस्।')} />
                    ) : (
                      <div className="divide-y divide-black/5 dark:divide-white/10">
                        {filtered.map((j) => {
                          const v = cols.vehicles.get(j.vehicleId);
                          const op = cols.users.get(j.operatorId);
                          return (
                            <div key={j.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-slate-900 dark:text-white">{j.title}</span>
                                  <Badge tone={statusTone(j.status)} dot>{j.status}</Badge>
                                </div>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {v?.plate ?? j.vehicleId} · {op?.name ?? j.operatorId} · {tr('Due', 'म्याद')}: {fmtDate(j.due)} · {npr(j.cost, lang)}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                {j.status === 'scheduled' && (
                                  <Button size="sm" variant="accent" loading={busyId === j.id} onClick={() => updateStatus(j, 'in_progress')}>
                                    <Play className="h-3.5 w-3.5" />
                                    {tr('Approve / Start', 'स्वीकृत / सुरु')}
                                  </Button>
                                )}
                                {j.status !== 'done' && (
                                  <Button size="sm" variant="success" loading={busyId === j.id} onClick={() => updateStatus(j, 'done')}>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {tr('Mark done', 'सम्पन्न')}
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                </div>

                <div className="space-y-6 lg:col-span-5">
                  <Card title={tr('Cost totals by status', 'स्थिति अनुसार मर्मत खर्च')}>
                    <div className="h-60 w-full text-slate-500 dark:text-slate-400">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
                          <XAxis dataKey="name" stroke="currentColor" fontSize={12} />
                          <YAxis stroke="currentColor" fontSize={12} />
                          <Tooltip
                            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                            formatter={(v: number) => [npr(v, lang), tr('Cost', 'खर्च')]}
                          />
                          <Bar dataKey="cost" fill="#DC143C" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card title={tr('Overdue service & expiring insurance', 'म्याद नाघेको सेवा र बीमा')}>
                    {complianceAlerts.length === 0 ? (
                      <EmptyState title={tr('All vehicles compliant', 'सबै सवारी अद्यावधिक छन्')} />
                    ) : (
                      <ul className="divide-y divide-black/5 dark:divide-white/10">
                        {complianceAlerts.map((v) => {
                          const serviceOverdue = v.nextService <= todayIso;
                          const insExpiring = v.insuranceExpiry <= soonIso;
                          return (
                            <li key={v.id} className="flex items-start justify-between gap-2 py-2.5 text-xs">
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">{v.plate}</p>
                                <p className="text-slate-500 dark:text-slate-400">
                                  {tr('Next service', 'अर्को सेवा')}: {v.nextService} · {tr('Insurance', 'बीमा')}: {v.insuranceExpiry}
                                </p>
                              </div>
                              <Badge tone={serviceOverdue ? 'danger' : 'warning'}>
                                <AlertTriangle className="h-3 w-3" />
                                {serviceOverdue
                                  ? tr('Service overdue', 'सेवा म्याद नाघ्यो')
                                  : insExpiring
                                    ? tr('Expiring soon', 'चाँडै म्याद सकिने')
                                    : tr('Due soon', 'चाँडै सेवा')}
                              </Badge>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </Card>
                </div>
              </div>
            </>
          );
        }}
      </QueryView>
    </div>
  );
}
