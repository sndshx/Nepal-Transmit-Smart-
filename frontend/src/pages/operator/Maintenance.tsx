import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { deleteMaintenance, listMaintenance, listVehicles, saveMaintenance } from '@/services/vehicleService';
import type { MaintenanceJob } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { cn, fmtDate, npr } from '@/utils/format';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import KpiCard from '@/components/admin/KpiCard';

const schema = z.object({
  vehicleId: z.string().min(1, 'Select a vehicle'),
  title: z.string().min(3, 'Enter job description'),
  status: z.enum(['scheduled', 'in_progress', 'done']),
  due: z.string().min(1, 'Select due date'),
  cost: z.coerce.number().min(0, 'Cost must be 0 or more'),
});
type FormValues = z.infer<typeof schema>;

const COLUMNS: { key: MaintenanceJob['status']; en: string; ne: string }[] = [
  { key: 'scheduled', en: 'Scheduled', ne: 'तय गरिएको' },
  { key: 'in_progress', en: 'In progress', ne: 'मर्मत भइरहेको' },
  { key: 'done', en: 'Done', ne: 'सम्पन्न' },
];

export default function Maintenance() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceJob | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MaintenanceJob | null>(null);
  const [busy, setBusy] = useState(false);

  const q = useQuery(async () => {
    const [jobs, vehicles] = await Promise.all([listMaintenance(user.id), listVehicles({ operatorId: user.id })]);
    return { jobs, vehicles };
  }, [user.id]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const todayIso = new Date().toISOString().slice(0, 10);

  const openAdd = () => {
    setEditing(null);
    reset({
      vehicleId: q.data?.vehicles[0]?.id ?? '',
      title: '',
      status: 'scheduled',
      due: todayIso,
      cost: 2500,
    });
    setModalOpen(true);
  };

  const openEdit = (job: MaintenanceJob) => {
    setEditing(job);
    reset({
      vehicleId: job.vehicleId,
      title: job.title,
      status: job.status,
      due: job.due,
      cost: job.cost,
    });
    setModalOpen(true);
  };

  const onSubmit = async (vals: FormValues) => {
    try {
      await saveMaintenance({
        id: editing?.id,
        operatorId: user.id,
        ...vals,
      });
      toast.success(editing ? tr('Job updated', 'मर्मत अद्यावधिक भयो') : tr('Maintenance job added', 'मर्मत कार्य थपियो'));
      setModalOpen(false);
    } catch {
      toast.error(tr('Failed to save maintenance job', 'मर्मत सुरक्षित गर्न सकिएन'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteMaintenance(deleteTarget.id);
      toast.info(tr('Job removed', 'मर्मत हटाइयो'));
      setDeleteTarget(null);
    } catch {
      toast.error(tr('Failed to delete job', 'मर्मत हटाउन सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  const totals = useMemo(() => {
    const jobs = q.data?.jobs ?? [];
    const totalCost = jobs.reduce((s, j) => s + j.cost, 0);
    const activeCost = jobs.filter((j) => j.status !== 'done').reduce((s, j) => s + j.cost, 0);
    const overdue = jobs.filter((j) => j.status !== 'done' && j.due < todayIso).length;
    return { totalCost, activeCost, overdue };
  }, [q.data?.jobs, todayIso]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Maintenance', 'मर्मत सम्भार')}
        subtitle={tr('सवारी मर्मत कार्यतालिका र खर्च', 'Track scheduled services, active repairs and overdue inspections')}
        actions={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> {tr('Add job', 'मर्मत थप्नुहोस्')}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label={tr('Total maintenance cost', 'कुल मर्मत खर्च')} value={npr(totals.totalCost, lang)} icon={<Wrench className="h-5 w-5" />} tone="primary" />
        <KpiCard label={tr('Open jobs cost', 'बाँकी कार्य खर्च')} value={npr(totals.activeCost, lang)} icon={<CheckCircle2 className="h-5 w-5" />} tone="secondary" />
        <KpiCard label={tr('Overdue jobs', 'म्याद नाघेका')} value={totals.overdue} icon={<AlertTriangle className="h-5 w-5" />} tone={totals.overdue > 0 ? 'danger' : 'success'} />
      </div>

      <QueryView q={q}>
        {({ jobs, vehicles }) => {
          const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
          if (!jobs.length) {
            return (
              <EmptyState
                title={tr('No maintenance jobs', 'कुनै मर्मत कार्य छैन')}
                message={tr('Add a scheduled service or repair job to track fleet health.', 'सवारी स्वास्थ्य ट्र्याक गर्न मर्मत कार्य थप्नुहोस्।')}
                action={<Button onClick={openAdd}>{tr('Add job', 'मर्मत थप्नुहोस्')}</Button>}
              />
            );
          }

          return (
            <div className="grid gap-4 lg:grid-cols-3">
              {COLUMNS.map((col) => {
                const colJobs = jobs.filter((j) => j.status === col.key);
                const colCost = colJobs.reduce((s, j) => s + j.cost, 0);
                return (
                  <div key={col.key} className="card flex flex-col p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone(col.key)} dot>{tr(col.en, col.ne)}</Badge>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">({colJobs.length})</span>
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{npr(colCost, lang)}</span>
                    </div>

                    <div className="space-y-3">
                      {colJobs.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                          {tr('Empty', 'खाली')}
                        </p>
                      ) : (
                        colJobs.map((job) => {
                          const v = vehicleMap.get(job.vehicleId);
                          const overdue = job.status !== 'done' && job.due < todayIso;
                          return (
                            <div
                              key={job.id}
                              className={cn(
                                'rounded-xl border p-3 transition',
                                overdue
                                  ? 'border-danger/50 bg-danger/5 dark:border-danger/40 dark:bg-danger/10'
                                  : 'border-black/5 bg-slate-50/70 dark:border-white/10 dark:bg-navy-600/50',
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-xs font-bold text-secondary dark:text-blue-300">{v?.plate ?? job.vehicleId}</p>
                                  <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{job.title}</h3>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEdit(job)}
                                    aria-label={tr('Edit job', 'सम्पादन')}
                                    className="rounded-lg p-1 text-slate-500 hover:bg-white dark:hover:bg-white/10"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(job)}
                                    aria-label={tr('Delete job', 'हटाउनुहोस्')}
                                    className="rounded-lg p-1 text-danger hover:bg-white dark:hover:bg-white/10"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              <div className="mt-2 flex items-center justify-between text-xs">
                                <span className={cn('font-semibold', overdue ? 'text-danger' : 'text-slate-500 dark:text-slate-400')}>
                                  {overdue ? tr('Overdue: ', 'म्याद नाघेको: ') : tr('Due: ', 'मिति: ')}
                                  {fmtDate(job.due)}
                                </span>
                                <span className="font-extrabold text-slate-900 dark:text-white">{npr(job.cost, lang)}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        }}
      </QueryView>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? tr('Edit maintenance job', 'मर्मत सम्पादन') : tr('Add maintenance job', 'नयाँ मर्मत थप्नुहोस्')}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label={tr('Vehicle', 'सवारी')}
            options={(q.data?.vehicles ?? []).map((v) => ({ value: v.id, label: `${v.plate} (${v.type})` }))}
            error={errors.vehicleId?.message}
            {...register('vehicleId')}
          />
          <Input
            label={tr('Work description', 'कार्य विवरण')}
            placeholder={tr('e.g. Brake pads replacement', 'जस्तै: ब्रेक प्याड मर्मत')}
            error={errors.title?.message}
            {...register('title')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label={tr('Status', 'स्थिति')}
              options={COLUMNS.map((c) => ({ value: c.key, label: tr(c.en, c.ne) }))}
              error={errors.status?.message}
              {...register('status')}
            />
            <Input type="date" label={tr('Due date', 'अन्तिम मिति')} error={errors.due?.message} {...register('due')} />
          </div>
          <Input type="number" min={0} label={tr('Estimated cost (NPR)', 'अनुमानित खर्च (रू)')} error={errors.cost?.message} {...register('cost')} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" loading={isSubmitting}>{tr('Save job', 'सुरक्षित गर्नुहोस्')}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={busy}
        danger
        title={tr('Delete maintenance job?', 'मर्मत कार्य हटाउने?')}
        message={tr('This action cannot be undone.', 'यो कार्य पूर्ववत गर्न सकिँदैन।')}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
