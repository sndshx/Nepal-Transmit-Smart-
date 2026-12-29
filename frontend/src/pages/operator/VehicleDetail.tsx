import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft, Edit2, Trash2, Users, Gauge, Clock, Wrench,
  Accessibility, ShieldCheck, Calendar,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import Input from '@/components/common/Input';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import LiveMap from '@/components/map/LiveMap';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as vehicleService from '@/services/vehicleService';
import * as routeService from '@/services/routeService';
import * as tripService from '@/services/tripService';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { fmtDate, fmtTime, npr } from '@/utils/format';

const editSchema = z.object({
  plate: z.string().min(4),
  type: z.enum(['microbus', 'tempo', 'bus']),
  capacity: z.coerce.number().int().min(4).max(80),
  routeId: z.string().min(1),
  year: z.coerce.number().int().min(1995).max(new Date().getFullYear() + 1),
  accessible: z.boolean(),
  womenSafe: z.boolean(),
  status: z.enum(['active', 'idle', 'maintenance']),
  insuranceExpiry: z.string().min(1),
  nextService: z.string().min(1),
});
type EditForm = z.infer<typeof editSchema>;

export default function OperatorVehicleDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr, lang } = useT();
  const navigate = useNavigate();

  const vehicleQ = useQuery(() => vehicleService.getVehicle(id), [id]);
  const routesQ = useQuery(() => routeService.listRoutes({ operatorId }), [operatorId]);
  const driversQ = useQuery(() => vehicleService.listDrivers({ operatorId }), [operatorId]);
  const maintQ = useQuery(() => vehicleService.listMaintenance(operatorId), [operatorId]);
  const tripsQ = useQuery(() => tripService.listTrips({ vehicleId: id }), [id]);

  const liveList = useLiveVehicles((v) => v.id === id);
  const liveVehicle = liveList[0];

  const [assigning, setAssigning] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditForm>({
    resolver: zodResolver(editSchema),
  });

  const vehicleMaintenance = useMemo(
    () => (maintQ.data ?? []).filter((m) => m.vehicleId === id),
    [maintQ.data, id],
  );

  const activeDrivers = useMemo(
    () => (driversQ.data ?? []).filter((d) => d.status === 'active'),
    [driversQ.data],
  );

  const routeMap = useMemo(
    () => new Map((routesQ.data ?? []).map((r) => [r.id, r])),
    [routesQ.data],
  );

  const handleAssignDriver = async (driverId: string) => {
    setAssigning(true);
    try {
      await vehicleService.assignDriver(id, driverId || undefined);
      toast.success(driverId ? tr('Driver assigned', 'चालक तोकियो') : tr('Driver unassigned', 'चालक हटाइयो'));
    } catch (e) {
      toast.error(tr('Assignment failed', 'चालक तोक्न असफल'), (e as Error).message);
    } finally {
      setAssigning(false);
    }
  };

  const openEdit = () => {
    const v = vehicleQ.data;
    if (!v) return;
    reset({
      plate: v.plate,
      type: v.type,
      capacity: v.capacity,
      routeId: v.routeId,
      year: v.year,
      accessible: v.accessible,
      womenSafe: v.womenSafe,
      status: v.status,
      insuranceExpiry: v.insuranceExpiry.slice(0, 10),
      nextService: v.nextService.slice(0, 10),
    });
    setEditOpen(true);
  };

  const onSaveEdit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      await vehicleService.updateVehicle(id, values);
      toast.success(tr('Vehicle updated', 'गाडी अद्यावधिक भयो'));
      setEditOpen(false);
    } catch (e) {
      toast.error(tr('Update failed', 'अद्यावधिक असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  });

  const onDelete = async () => {
    setSaving(true);
    try {
      await vehicleService.deleteVehicle(id);
      toast.success(tr('Vehicle deleted', 'गाडी हटाइयो'));
      navigate('/operator/vehicles');
    } catch (e) {
      toast.error(tr('Delete failed', 'हटाउन असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/operator/vehicles" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to vehicles', 'गाडी सूचीमा फर्कनुहोस्')}
        </Link>
        <QueryView q={vehicleQ} skeleton={<SkeletonCards count={3} />}>
          {(v) => {
            if (!v) {
              return (
                <EmptyState
                  title={tr('Vehicle not found', 'गाडी भेटिएन')}
                  action={<Link to="/operator/vehicles"><Button>{tr('All vehicles', 'सबै गाडी')}</Button></Link>}
                />
              );
            }
            const route = routeMap.get(v.routeId);
            const assignedDriver = driversQ.data?.find((d) => d.id === v.driverId);

            return (
              <div className="space-y-6">
                <PageHeader
                  title={v.plate}
                  subtitle={`${v.type.toUpperCase()} · ${v.year} · ${route ? tr(route.name, route.nameNe) : ''}`}
                  actions={
                    <div className="flex items-center gap-2">
                      <Badge tone={statusTone(v.status)} dot>{v.status}</Badge>
                      <Button variant="outline" size="sm" onClick={openEdit}>
                        <Edit2 className="h-4 w-4" />
                        {tr('Edit', 'सम्पादन')}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                        <Trash2 className="h-4 w-4" />
                        {tr('Delete', 'हटाउनुहोस्')}
                      </Button>
                    </div>
                  }
                />

                {/* Live Telemetry & Mini-map */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <Card
                    title={tr('Live Position', 'लाइभ स्थान')}
                    action={
                      <Badge tone={liveVehicle?.online ? 'success' : 'neutral'} dot>
                        {liveVehicle?.online ? tr('GPS Live', 'GPS लाइभ') : tr('Offline', 'अफलाइन')}
                      </Badge>
                    }
                    className="lg:col-span-2"
                  >
                    <LiveMap
                      height={280}
                      vehicles={liveVehicle ? [liveVehicle] : []}
                      routeIds={v.routeId ? [v.routeId] : []}
                      followVehicleId={v.id}
                      center={[liveVehicle?.lat ?? v.lat, liveVehicle?.lng ?? v.lng]}
                      zoom={14}
                    />
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <Users className="h-3.5 w-3.5" /> {tr('Live Load', 'यात्रु संख्या')}
                        </p>
                        <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                          {liveVehicle?.load ?? v.load} / {v.capacity}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <Gauge className="h-3.5 w-3.5" /> {tr('Speed', 'गति')}
                        </p>
                        <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                          {Math.round(liveVehicle?.speed ?? v.speed)} km/h
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5" /> {tr('Next Stop ETA', 'अर्को स्टप ETA')}
                        </p>
                        <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                          {liveVehicle?.etaMin !== undefined ? `${liveVehicle.etaMin} min` : '—'}
                        </p>
                      </div>
                    </div>
                  </Card>

                  <div className="space-y-5">
                    <Card title={tr('Assigned Driver', 'तोकिएको चालक')}>
                      {assignedDriver ? (
                        <div className="mb-4 flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                          <div>
                            <Link to={`/operator/drivers/${assignedDriver.id}`} className="font-bold text-primary hover:underline">
                              {assignedDriver.name}
                            </Link>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{assignedDriver.phone}</p>
                          </div>
                          <Badge tone={statusTone(assignedDriver.status)}>{assignedDriver.status}</Badge>
                        </div>
                      ) : (
                        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
                          {tr('No driver currently assigned.', 'अहिले कुनै चालक तोकिएको छैन।')}
                        </p>
                      )}
                      <Select
                        label={tr('Assign / Change Driver', 'चालक तोक्नुहोस् / बदल्नुहोस्')}
                        disabled={assigning}
                        value={v.driverId ?? ''}
                        onChange={(e) => handleAssignDriver(e.target.value)}
                        placeholder={tr('Unassigned', 'तोकिएको छैन')}
                        options={activeDrivers.map((d) => ({ value: d.id, label: `${d.name} (${d.phone})` }))}
                      />
                    </Card>

                    <Card title={tr('Vehicle Specs', 'गाडीको विवरण')}>
                      <dl className="space-y-2.5 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">{tr('Type', 'प्रकार')}</dt>
                          <dd className="inline-flex items-center gap-1.5 font-semibold capitalize">
                            <VehicleIcon type={v.type} className="h-4 w-4 text-primary" /> {v.type}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">{tr('Last Service', 'पछिल्लो सर्भिस')}</dt>
                          <dd className="font-semibold">{fmtDate(v.lastService)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">{tr('Next Service', 'अर्को सर्भिस')}</dt>
                          <dd className="font-semibold">{fmtDate(v.nextService)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">{tr('Insurance Expiry', 'बीमा म्याद')}</dt>
                          <dd className="font-semibold">{fmtDate(v.insuranceExpiry)}</dd>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {v.accessible && (
                            <Badge tone="secondary">
                              <Accessibility className="h-3.5 w-3.5" /> {tr('Accessible', 'अपाङ्गमैत्री')}
                            </Badge>
                          )}
                          {v.womenSafe && (
                            <Badge tone="primary">
                              <ShieldCheck className="h-3.5 w-3.5" /> {tr('Women Safe', 'महिला सुरक्षित')}
                            </Badge>
                          )}
                        </div>
                      </dl>
                    </Card>
                  </div>
                </div>

                {/* Maintenance & Trips */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <Card title={tr('Maintenance History', 'मर्मत इतिहास')}>
                    {vehicleMaintenance.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">{tr('No maintenance records.', 'कुनै मर्मत अभिलेख छैन।')}</p>
                    ) : (
                      <div className="space-y-2.5">
                        {vehicleMaintenance.map((m) => (
                          <div key={m.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                            <div className="flex items-center gap-3">
                              <Wrench className="h-4 w-4 text-slate-400" />
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {fmtDate(m.due)} · {npr(m.cost, lang)}
                                </p>
                              </div>
                            </div>
                            <Badge tone={statusTone(m.status)}>{m.status.replace('_', ' ')}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card title={tr('Trips of this Vehicle', 'यस गाडीका यात्राहरू')}>
                    <QueryView q={tripsQ}>
                      {(trips) =>
                        trips.length === 0 ? (
                          <p className="py-6 text-center text-sm text-slate-500">{tr('No trips recorded.', 'कुनै यात्रा अभिलेख छैन।')}</p>
                        ) : (
                          <div className="space-y-2.5">
                            {trips.slice(0, 8).map((t) => {
                              const r = routeMap.get(t.routeId);
                              return (
                                <div key={t.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                                  <div className="flex items-center gap-3">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <div>
                                      <p className="text-sm font-bold text-slate-900 dark:text-white">{r ? tr(r.name, r.nameNe) : t.routeId}</p>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {fmtDate(t.departure)} · {fmtTime(t.departure)} · {t.seatsTaken.length}/{t.seatsTotal} {tr('seats', 'सिट')}
                                      </p>
                                    </div>
                                  </div>
                                  <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>
                                </div>
                              );
                            })}
                          </div>
                        )
                      }
                    </QueryView>
                  </Card>
                </div>
              </div>
            );
          }}
        </QueryView>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={tr('Edit Vehicle', 'गाडी सम्पादन')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" form="edit-vehicle-form" loading={saving}>{tr('Save', 'बचत')}</Button>
          </>
        }
      >
        <form id="edit-vehicle-form" onSubmit={onSaveEdit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label={tr('Plate Number', 'नम्बर प्लेट')} error={errors.plate?.message} {...register('plate')} />
          <Select
            label={tr('Vehicle Type', 'प्रकार')}
            options={[
              { value: 'bus', label: tr('Bus', 'बस') },
              { value: 'microbus', label: tr('Microbus', 'माइक्रोबस') },
              { value: 'tempo', label: tr('Tempo', 'टेम्पो') },
            ]}
            {...register('type')}
          />
          <Input label={tr('Capacity', 'क्षमता')} type="number" error={errors.capacity?.message} {...register('capacity')} />
          <Input label={tr('Year', 'वर्ष')} type="number" error={errors.year?.message} {...register('year')} />
          <Select
            label={tr('Route', 'रुट')}
            options={(routesQ.data ?? []).map((r) => ({ value: r.id, label: tr(r.name, r.nameNe) }))}
            {...register('routeId')}
          />
          <Select
            label={tr('Status', 'स्थिति')}
            options={[
              { value: 'active', label: tr('Active', 'सक्रिय') },
              { value: 'idle', label: tr('Idle', 'निष्क्रिय') },
              { value: 'maintenance', label: tr('Maintenance', 'मर्मत') },
            ]}
            {...register('status')}
          />
          <Input label={tr('Insurance Expiry', 'बीमा म्याद')} type="date" {...register('insuranceExpiry')} />
          <Input label={tr('Next Service', 'अर्को सर्भिस')} type="date" {...register('nextService')} />
          <div className="flex gap-6 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="h-4 w-4 accent-primary" {...register('accessible')} />
              {tr('Accessible', 'अपाङ्गमैत्री')}
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="h-4 w-4 accent-primary" {...register('womenSafe')} />
              {tr('Women-safe', 'महिला सुरक्षित')}
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={onDelete}
        loading={saving}
        danger
        title={tr('Delete Vehicle', 'गाडी हटाउनुहोस्')}
        message={tr('Are you sure you want to delete this vehicle?', 'के तपाईं यो गाडी हटाउन निश्चित हुनुहुन्छ?')}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
