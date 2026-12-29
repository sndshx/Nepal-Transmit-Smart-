import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import { ErrorState } from '@/components/common/EmptyState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as routeService from '@/services/routeService';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { npr } from '@/utils/format';
import type { Route } from '@/types/route';

const routeSchema = z.object({
  name: z.string().min(3, 'Route name is required'),
  nameNe: z.string().min(2, 'Nepali route name is required'),
  stopIds: z.array(z.string()).min(2, 'Select at least 2 stops'),
  distanceKm: z.coerce.number().min(1, 'Min 1 km').max(500),
  durationMin: z.coerce.number().int().min(5, 'Min 5 min').max(1440),
  vehicleType: z.enum(['microbus', 'tempo', 'bus']),
  baseFare: z.coerce.number().min(5, 'Min रू 5'),
  perKm: z.coerce.number().min(0.5, 'Min रू 0.5'),
  frequencyMin: z.coerce.number().int().min(2, 'Min 2 min'),
  color: z.string().min(4),
  active: z.boolean(),
});
type RouteForm = z.infer<typeof routeSchema>;

export default function OperatorRoutes() {
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr, lang } = useT();
  const navigate = useNavigate();

  const routesQ = useQuery(() => routeService.listRoutes({ operatorId }), [operatorId]);
  const stopsQ = useQuery(() => routeService.listStops(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Route | null>(null);
  const [deleting, setDeleting] = useState<Route | null>(null);
  const [saving, setSaving] = useState(false);
  const [pickStop, setPickStop] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RouteForm>({
    resolver: zodResolver(routeSchema),
  });

  const stopIds = watch('stopIds') ?? [];
  const stopMap = useMemo(() => new Map((stopsQ.data ?? []).map((s) => [s.id, s])), [stopsQ.data]);

  const openAdd = () => {
    setEditing(null);
    setPickStop('');
    reset({
      name: '',
      nameNe: '',
      stopIds: [],
      distanceKm: 12,
      durationMin: 40,
      vehicleType: 'bus',
      baseFare: 15,
      perKm: 1.8,
      frequencyMin: 10,
      color: '#DC143C',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (r: Route) => {
    setEditing(r);
    setPickStop('');
    reset({
      name: r.name,
      nameNe: r.nameNe,
      stopIds: [...r.stopIds],
      distanceKm: r.distanceKm,
      durationMin: r.durationMin,
      vehicleType: r.vehicleType,
      baseFare: r.baseFare,
      perKm: r.perKm,
      frequencyMin: r.frequencyMin,
      color: r.color,
      active: r.active,
    });
    setModalOpen(true);
  };

  const addStop = () => {
    if (!pickStop || stopIds.includes(pickStop)) return;
    setValue('stopIds', [...stopIds, pickStop], { shouldValidate: true });
    setPickStop('');
  };

  const removeStop = (idx: number) => {
    setValue('stopIds', stopIds.filter((_, i) => i !== idx), { shouldValidate: true });
  };

  const moveStop = (idx: number, dir: -1 | 1) => {
    const next = [...stopIds];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setValue('stopIds', next, { shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await routeService.updateRoute(editing.id, values);
        toast.success(tr('Route updated', 'रुट अद्यावधिक भयो'));
      } else {
        await routeService.createRoute({ ...values, operatorId });
        toast.success(tr('Route created', 'रुट थपियो'));
      }
      setModalOpen(false);
    } catch (e) {
      toast.error(tr('Failed to save route', 'रुट बचत गर्न असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  });

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await routeService.deleteRoute(deleting.id);
      toast.success(tr('Route deleted', 'रुट हटाइयो'));
      setDeleting(null);
    } catch (e) {
      toast.error(tr('Failed to delete route', 'रुट हटाउन असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo<Column<Route>[]>(
    () => [
      {
        key: 'name',
        header: tr('Route', 'रुट'),
        sortValue: (r) => r.name,
        render: (r) => (
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden />
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{tr(r.name, r.nameNe)}</p>
              <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                {r.vehicleType} · {r.stopIds.length} {tr('stops', 'स्टप')}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'distanceKm',
        header: tr('Distance / Time', 'दूरी / समय'),
        sortValue: (r) => r.distanceKm,
        render: (r) => (
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {r.distanceKm} km · {r.durationMin} min
          </span>
        ),
      },
      {
        key: 'baseFare',
        header: tr('Fare', 'भाडा'),
        sortValue: (r) => r.baseFare,
        render: (r) => (
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {npr(r.baseFare, lang)} + {npr(r.perKm, lang)}/km
          </span>
        ),
      },
      {
        key: 'frequencyMin',
        header: tr('Frequency', 'आवृत्ति'),
        sortValue: (r) => r.frequencyMin,
        render: (r) => <span className="text-xs text-slate-600 dark:text-slate-300">{tr(`Every ${r.frequencyMin} min`, `हरेक ${r.frequencyMin} मिनेट`)}</span>,
      },
      {
        key: 'active',
        header: tr('Status', 'स्थिति'),
        sortValue: (r) => (r.active ? 1 : 0),
        render: (r) => (
          <Badge tone={r.active ? 'success' : 'neutral'} dot>
            {r.active ? tr('Active', 'सक्रिय') : tr('Inactive', 'निष्क्रिय')}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: tr('Actions', 'कार्य'),
        className: 'text-right',
        render: (r) => (
          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" aria-label={tr('Edit route', 'रुट सम्पादन')} onClick={() => openEdit(r)}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-danger hover:bg-danger/10"
              aria-label={tr('Delete route', 'रुट हटाउनुहोस्')}
              onClick={() => setDeleting(r)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [tr, lang],
  );

  if (routesQ.error) {
    return <ErrorState message={routesQ.error} onRetry={routesQ.reload} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Routes', 'रुटहरू')}
        subtitle={tr('Configure your transit corridors, stops, and fares', 'तपाईंका रुट, स्टप र भाडा दर व्यवस्थापन गर्नुहोस्')}
        actions={
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            {tr('Add route', 'रुट थप्नुहोस्')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={routesQ.data}
        rowKey={(r) => r.id}
        loading={routesQ.loading && !routesQ.data}
        onRowClick={(r) => navigate(`/operator/routes/${r.id}`)}
        searchText={(r) => `${r.name} ${r.nameNe} ${r.vehicleType}`}
        emptyTitle={tr('No routes found', 'कुनै रुट भेटिएन')}
        emptyMessage={tr('Create your first route to schedule trips.', 'यात्रा तालिका बनाउन पहिलो रुट थप्नुहोस्।')}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? tr('Edit Route', 'रुट सम्पादन') : tr('Create Route', 'नयाँ रुट थप्नुहोस्')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" form="route-form" loading={saving}>
              {editing ? tr('Save changes', 'बचत गर्नुहोस्') : tr('Create route', 'रुट थप्नुहोस्')}
            </Button>
          </>
        }
      >
        <form id="route-form" onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={tr('Route Name (EN)', 'रुट नाम (अंग्रेजी)')} placeholder="Kalanki - Koteshwor" error={errors.name?.message} {...register('name')} />
            <Input label={tr('Route Name (NE)', 'रुट नाम (नेपाली)')} placeholder="कलंकी - कोटेश्वर" error={errors.nameNe?.message} {...register('nameNe')} />
          </div>

          {/* Ordered Stops Builder */}
          <div className="rounded-xl border border-black/10 p-3 dark:border-white/10">
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              {tr('Ordered Stops (min 2)', 'क्रमिक स्टपहरू (कम्तीमा २)')}
            </label>
            <div className="flex gap-2">
              <Select
                aria-label={tr('Choose stop', 'स्टप छान्नुहोस्')}
                value={pickStop}
                onChange={(e) => setPickStop(e.target.value)}
                placeholder={tr('Select a stop to add...', 'थप्न स्टप छान्नुहोस्...')}
                options={(stopsQ.data ?? [])
                  .filter((s) => !stopIds.includes(s.id))
                  .map((s) => ({ value: s.id, label: tr(s.name, s.nameNe) }))}
              />
              <Button type="button" variant="secondary" onClick={addStop} disabled={!pickStop}>
                {tr('Add', 'थप्नुहोस्')}
              </Button>
            </div>
            {errors.stopIds?.message && <p className="mt-1 text-xs font-medium text-danger">{errors.stopIds.message}</p>}

            {stopIds.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {stopIds.map((sid, idx) => {
                  const s = stopMap.get(sid);
                  return (
                    <li key={sid} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-white/5">
                      <span className="font-medium">
                        {idx + 1}. {s ? tr(s.name, s.nameNe) : sid}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          disabled={idx === 0}
                          aria-label={tr('Move up', 'माथि सार्नुहोस्')}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-white/10"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          disabled={idx === stopIds.length - 1}
                          aria-label={tr('Move down', 'तल सार्नुहोस्')}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-white/10"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStop(idx)}
                          aria-label={tr('Remove stop', 'स्टप हटाउनुहोस्')}
                          className="rounded p-1 text-danger hover:bg-danger/10"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Input label={tr('Distance (km)', 'दूरी (किमी)')} type="number" step="0.1" error={errors.distanceKm?.message} {...register('distanceKm')} />
            <Input label={tr('Duration (min)', 'समय (मिनेट)')} type="number" error={errors.durationMin?.message} {...register('durationMin')} />
            <Select
              label={tr('Vehicle Type', 'गाडी प्रकार')}
              options={[
                { value: 'bus', label: tr('Bus', 'बस') },
                { value: 'microbus', label: tr('Microbus', 'माइक्रोबस') },
                { value: 'tempo', label: tr('Tempo', 'टेम्पो') },
              ]}
              {...register('vehicleType')}
            />
            <Input label={tr('Base Fare (रू)', 'आधार भाडा (रू)')} type="number" error={errors.baseFare?.message} {...register('baseFare')} />
            <Input label={tr('Per Km (रू)', 'प्रति किमी (रू)')} type="number" step="0.1" error={errors.perKm?.message} {...register('perKm')} />
            <Input label={tr('Frequency (min)', 'आवृत्ति (मिनेट)')} type="number" error={errors.frequencyMin?.message} {...register('frequencyMin')} />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="route-color" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {tr('Route Color', 'रुट रङ')}
              </label>
              <input id="route-color" type="color" className="h-9 w-12 cursor-pointer rounded border border-black/10 bg-transparent" {...register('color')} />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <input type="checkbox" className="h-4 w-4 rounded accent-primary" {...register('active')} />
              {tr('Route active', 'रुट सक्रिय छ')}
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={saving}
        danger
        title={tr('Delete Route', 'रुट हटाउनुहोस्')}
        message={tr(
          `Are you sure you want to delete "${deleting?.name ?? ''}"?`,
          `के तपाईं "${deleting?.nameNe ?? ''}" हटाउन निश्चित हुनुहुन्छ?`,
        )}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
