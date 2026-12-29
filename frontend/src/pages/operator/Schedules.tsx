import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Clock, ExternalLink, Plus, Timer, XCircle } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { cancelTrip, createTrip, listTrips, updateTrip } from '@/services/tripService';
import { listRoutes } from '@/services/routeService';
import { listDrivers, listVehicles } from '@/services/vehicleService';
import { toast } from '@/store/notificationStore';
import { fmtDateTime, npr } from '@/utils/format';
import type { Trip } from '@/types/trip';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Select from '@/components/common/Select';
import Input from '@/components/common/Input';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import QueryView from '@/components/common/QueryView';
import { SkeletonTable } from '@/components/common/Skeleton';

const schema = z.object({
  routeId: z.string().min(1, 'Select a route'),
  vehicleId: z.string().min(1, 'Select a vehicle'),
  driverId: z.string().min(1, 'Select a driver'),
  departure: z.string().min(1, 'Select departure date & time'),
});
type FormValues = z.infer<typeof schema>;

function defaultDeparture(hour?: number) {
  const d = new Date();
  if (hour !== undefined && !Number.isNaN(hour)) {
    if (d.getHours() >= hour) d.setDate(d.getDate() + 1);
    d.setHours(hour, 0, 0, 0);
  } else {
    d.setHours(d.getHours() + 1, 0, 0, 0);
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Schedules() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const [params, setParams] = useSearchParams();

  const [routeFilter, setRouteFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Trip | null>(null);
  const [delayTarget, setDelayTarget] = useState<Trip | null>(null);
  const [delayMin, setDelayMin] = useState(10);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastCreated, setLastCreated] = useState(false);

  const q = useQuery(async () => {
    const [trips, routes, vehicles, drivers] = await Promise.all([
      listTrips({ operatorId: user.id }),
      listRoutes({ operatorId: user.id }),
      listVehicles({ operatorId: user.id }),
      listDrivers({ operatorId: user.id }),
    ]);
    return { trips, routes, vehicles, drivers };
  }, [user.id]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { routeId: '', vehicleId: '', driverId: '', departure: defaultDeparture() },
  });

  const selectedRouteId = watch('routeId');
  const selectedVehicleId = watch('vehicleId');

  // Prefill from ?routeId=&hour=&vehicleType=
  useEffect(() => {
    const qRoute = params.get('routeId');
    const qHour = params.get('hour');
    const qType = params.get('vehicleType');
    if ((qRoute || qHour || qType) && q.data) {
      const targetRoute = qRoute
        ? q.data.routes.find((r) => r.id === qRoute)
        : q.data.routes.find((r) => !qType || r.vehicleType === qType);
      const vMatch = targetRoute
        ? q.data.vehicles.find((v) => v.routeId === targetRoute.id && v.status !== 'maintenance')
        : undefined;
      reset({
        routeId: targetRoute?.id ?? '',
        vehicleId: vMatch?.id ?? '',
        driverId: vMatch?.driverId ?? '',
        departure: defaultDeparture(qHour ? Number(qHour) : undefined),
      });
      setFormError(null);
      setModalOpen(true);
    }
  }, [params, q.data, reset]);

  // Auto-suggest assigned driver when vehicle changes
  useEffect(() => {
    if (!q.data || !selectedVehicleId) return;
    const v = q.data.vehicles.find((x) => x.id === selectedVehicleId);
    if (v?.driverId) setValue('driverId', v.driverId);
  }, [selectedVehicleId, q.data, setValue]);

  const availableVehicles = useMemo(() => {
    if (!q.data) return [];
    return q.data.vehicles.filter(
      (v) => v.status !== 'maintenance' && (!selectedRouteId || v.routeId === selectedRouteId),
    );
  }, [q.data, selectedRouteId]);

  const openNew = () => {
    const firstRoute = q.data?.routes[0];
    const firstVeh = q.data?.vehicles.find((v) => v.status !== 'maintenance' && (!firstRoute || v.routeId === firstRoute.id));
    reset({
      routeId: firstRoute?.id ?? '',
      vehicleId: firstVeh?.id ?? '',
      driverId: firstVeh?.driverId ?? q.data?.drivers[0]?.id ?? '',
      departure: defaultDeparture(),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    if (params.has('routeId') || params.has('hour') || params.has('vehicleType')) {
      setParams({});
    }
  };

  const onSubmit = async (vals: FormValues) => {
    setFormError(null);
    try {
      await createTrip(vals);
      setLastCreated(true);
      toast.success(
        tr('Trip now visible in passenger search', 'यात्रा यात्रु खोजमा देखिनेछ'),
        tr('Schedule published to live timetable.', 'समयतालिका प्रकाशित भयो।'),
      );
      closeModal();
    } catch (e) {
      const msg = e instanceof Error ? e.message : tr('Failed to create schedule', 'समयतालिका थप्न सकिएन');
      setFormError(msg);
      toast.error(msg);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await cancelTrip(cancelTarget.id);
      toast.info(tr('Trip cancelled', 'यात्रा रद्द गरियो'));
      setCancelTarget(null);
    } catch {
      toast.error(tr('Could not cancel trip', 'यात्रा रद्द गर्न सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDelay = async () => {
    if (!delayTarget) return;
    setBusy(true);
    try {
      await updateTrip(delayTarget.id, { delayMin: Math.max(0, delayMin) });
      toast.success(tr('Delay updated', 'ढिलाइ अद्यावधिक भयो'));
      setDelayTarget(null);
    } catch {
      toast.error(tr('Could not update delay', 'ढिलाइ अद्यावधिक गर्न सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Schedules', 'समयतालिका')}
        subtitle={tr('यात्रा समयतालिका र प्रस्थान व्यवस्थापन', 'Manage departures, delays and driver assignments')}
        actions={
          <div className="flex items-center gap-2">
            {lastCreated && (
              <Link
                to="/app/search"
                className="inline-flex items-center gap-1 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/10"
              >
                {tr('Passenger search', 'यात्रु खोज')} <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <Button onClick={openNew}>
              <Plus className="h-4 w-4" /> {tr('New schedule', 'नयाँ समयतालिका')}
            </Button>
          </div>
        }
      />

      <QueryView q={q} skeleton={<SkeletonTable />}>
        {({ trips, routes, vehicles, drivers }) => {
          const routeMap = new Map(routes.map((r) => [r.id, r]));
          const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
          const driverMap = new Map(drivers.map((d) => [d.id, d]));

          const filtered = trips.filter((t) => {
            if (routeFilter && t.routeId !== routeFilter) return false;
            if (statusFilter && t.status !== statusFilter) return false;
            if (dateFilter && !t.departure.startsWith(dateFilter)) return false;
            return true;
          });

          const columns: Column<Trip>[] = [
            {
              key: 'departure',
              header: tr('Departure', 'प्रस्थान'),
              sortValue: (t) => t.departure,
              render: (t) => (
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{fmtDateTime(t.departure)}</p>
                  {t.delayMin > 0 && (
                    <span className="text-xs font-semibold text-warning">+{t.delayMin} min {tr('delay', 'ढिलाइ')}</span>
                  )}
                </div>
              ),
            },
            {
              key: 'route',
              header: tr('Route', 'रुट'),
              sortValue: (t) => routeMap.get(t.routeId)?.name ?? '',
              render: (t) => {
                const r = routeMap.get(t.routeId);
                return <span className="font-semibold text-slate-800 dark:text-slate-100">{lang === 'ne' ? r?.nameNe ?? r?.name : r?.name}</span>;
              },
            },
            {
              key: 'vehicle',
              header: tr('Vehicle', 'सवारी'),
              render: (t) => vehicleMap.get(t.vehicleId)?.plate ?? t.vehicleId,
            },
            {
              key: 'driver',
              header: tr('Driver', 'चालक'),
              render: (t) => driverMap.get(t.driverId)?.name ?? tr('Unassigned', 'तोकिएको छैन'),
            },
            {
              key: 'seats',
              header: tr('Seats', 'सिट'),
              render: (t) => `${t.seatsTaken.length}/${t.seatsTotal}`,
            },
            {
              key: 'fare',
              header: tr('Fare', 'भाडा'),
              render: (t) => npr(t.fare, lang),
            },
            {
              key: 'status',
              header: tr('Status', 'स्थिति'),
              sortValue: (t) => t.status,
              render: (t) => <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>,
            },
            {
              key: 'actions',
              header: tr('Actions', 'कार्य'),
              render: (t) => (
                <div className="flex items-center gap-1.5">
                  {t.status !== 'cancelled' && t.status !== 'completed' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDelayTarget(t);
                          setDelayMin(t.delayMin || 10);
                        }}
                      >
                        <Timer className="h-3.5 w-3.5" /> {tr('Delay', 'ढिलाइ')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setCancelTarget(t)} aria-label={tr('Cancel trip', 'यात्रा रद्द गर्नुहोस्')}>
                        <XCircle className="h-4 w-4 text-danger" />
                      </Button>
                    </>
                  )}
                </div>
              ),
            },
          ];

          return (
            <DataTable
              columns={columns}
              rows={filtered}
              rowKey={(t) => t.id}
              searchText={(t) => `${routeMap.get(t.routeId)?.name ?? ''} ${vehicleMap.get(t.vehicleId)?.plate ?? ''} ${driverMap.get(t.driverId)?.name ?? ''}`}
              emptyTitle={tr('No schedules found', 'कुनै समयतालिका भेटिएन')}
              emptyMessage={tr('Try clearing filters or create a new schedule.', 'फिल्टर हटाउनुहोस् वा नयाँ समयतालिका थप्नुहोस्।')}
              toolbar={
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={tr('Filter by route', 'रुट अनुसार फिल्टर')}
                    value={routeFilter}
                    onChange={(e) => setRouteFilter(e.target.value)}
                    className="input-base w-auto py-2 text-xs"
                  >
                    <option value="">{tr('All routes', 'सबै रुट')}</option>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>{lang === 'ne' ? r.nameNe : r.name}</option>
                    ))}
                  </select>
                  <select
                    aria-label={tr('Filter by status', 'स्थिति अनुसार फिल्टर')}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input-base w-auto py-2 text-xs"
                  >
                    <option value="">{tr('All statuses', 'सबै स्थिति')}</option>
                    <option value="scheduled">{tr('Scheduled', 'तय गरिएको')}</option>
                    <option value="ongoing">{tr('Ongoing', 'चालु')}</option>
                    <option value="completed">{tr('Completed', 'सम्पन्न')}</option>
                    <option value="cancelled">{tr('Cancelled', 'रद्द')}</option>
                  </select>
                  <input
                    type="date"
                    aria-label={tr('Filter by date', 'मिति अनुसार फिल्टर')}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="input-base w-auto py-2 text-xs"
                  />
                </div>
              }
            />
          );
        }}
      </QueryView>

      <Modal open={modalOpen} onClose={closeModal} title={tr('New schedule', 'नयाँ समयतालिका')}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">
              {formError}
            </div>
          )}
          <Select
            label={tr('Route', 'रुट')}
            placeholder={tr('Choose route…', 'रुट छान्नुहोस्…')}
            options={(q.data?.routes ?? []).map((r) => ({ value: r.id, label: lang === 'ne' ? r.nameNe : r.name }))}
            error={errors.routeId?.message}
            {...register('routeId')}
          />
          <Select
            label={tr('Vehicle (active/idle on route)', 'सवारी (रुटको सक्रिय)')}
            placeholder={tr('Choose vehicle…', 'सवारी छान्नुहोस्…')}
            options={availableVehicles.map((v) => ({ value: v.id, label: `${v.plate} (${v.type} · ${v.capacity} seats)` }))}
            error={errors.vehicleId?.message}
            {...register('vehicleId')}
          />
          <Select
            label={tr('Driver', 'चालक')}
            placeholder={tr('Choose driver…', 'चालक छान्नुहोस्…')}
            options={(q.data?.drivers ?? []).map((d) => ({ value: d.id, label: d.name }))}
            error={errors.driverId?.message}
            {...register('driverId')}
          />
          <Input
            type="datetime-local"
            label={tr('Departure time', 'प्रस्थान समय')}
            icon={<Calendar className="h-4 w-4" />}
            error={errors.departure?.message}
            {...register('departure')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={closeModal}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" loading={isSubmitting}>{tr('Create trip', 'यात्रा थप्नुहोस्')}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!delayTarget}
        onClose={() => setDelayTarget(null)}
        title={tr('Set trip delay', 'ढिलाइ सेट गर्नुहोस्')}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDelayTarget(null)}>{tr('Cancel', 'रद्द')}</Button>
            <Button loading={busy} onClick={handleSaveDelay}>{tr('Save delay', 'सुरक्षित गर्नुहोस्')}</Button>
          </>
        }
      >
        <Input
          type="number"
          min={0}
          max={180}
          label={tr('Delay (minutes)', 'ढिलाइ (मिनेट)')}
          icon={<Clock className="h-4 w-4" />}
          value={delayMin}
          onChange={(e) => setDelayMin(Number(e.target.value))}
        />
      </Modal>

      <ConfirmModal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={busy}
        danger
        title={tr('Cancel scheduled trip?', 'तय यात्रा रद्द गर्ने?')}
        message={tr('Passengers will no longer see this departure in search.', 'यात्रुहरूले यो प्रस्थान खोजमा देख्ने छैनन्।')}
        confirmLabel={tr('Cancel trip', 'रद्द गर्नुहोस्')}
      />
    </div>
  );
}
