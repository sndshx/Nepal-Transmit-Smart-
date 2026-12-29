import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CalendarPlus, Edit2, Trash2, MapPin, Clock, Bus, Banknote } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import LiveMap from '@/components/map/LiveMap';
import { useQuery } from '@/services/db';
import * as routeService from '@/services/routeService';
import * as tripService from '@/services/tripService';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';
import { calcFare, type PassengerType } from '@/utils/fare';
import { fmtTime, npr } from '@/utils/format';
import { useT } from '@/i18n';

const editRouteSchema = z.object({
  name: z.string().min(3),
  nameNe: z.string().min(2),
  distanceKm: z.coerce.number().min(1).max(500),
  durationMin: z.coerce.number().int().min(5).max(1440),
  vehicleType: z.enum(['microbus', 'tempo', 'bus']),
  baseFare: z.coerce.number().min(5),
  perKm: z.coerce.number().min(0.5),
  frequencyMin: z.coerce.number().int().min(2),
  color: z.string().min(4),
  active: z.boolean(),
});
type EditRouteForm = z.infer<typeof editRouteSchema>;

export default function OperatorRouteDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const { tr, lang } = useT();
  const navigate = useNavigate();

  const routeQ = useQuery(() => routeService.getRoute(id), [id]);
  const stopsQ = useQuery(() => routeService.listStops(), []);
  const tripsQ = useQuery(() => tripService.listTrips({ routeId: id, upcomingOnly: true }), [id]);
  const liveVehicles = useLiveVehicles((v) => v.routeId === id);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditRouteForm>({
    resolver: zodResolver(editRouteSchema),
  });

  const openEdit = () => {
    const r = routeQ.data;
    if (!r) return;
    reset({
      name: r.name,
      nameNe: r.nameNe,
      distanceKm: r.distanceKm,
      durationMin: r.durationMin,
      vehicleType: r.vehicleType,
      baseFare: r.baseFare,
      perKm: r.perKm,
      frequencyMin: r.frequencyMin,
      color: r.color,
      active: r.active,
    });
    setEditOpen(true);
  };

  const onSaveEdit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      await routeService.updateRoute(id, values);
      toast.success(tr('Route updated', 'रुट अद्यावधिक भयो'));
      setEditOpen(false);
    } catch (e) {
      toast.error(tr('Failed to update route', 'रुट अद्यावधिक गर्न असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  });

  const stopMap = useMemo(() => new Map((stopsQ.data ?? []).map((s) => [s.id, s])), [stopsQ.data]);

  const handleDelete = async () => {
    setSaving(true);
    try {
      await routeService.deleteRoute(id);
      toast.success(tr('Route deleted', 'रुट हटाइयो'));
      navigate('/operator/routes');
    } catch (e) {
      toast.error(tr('Failed to delete route', 'रुट हटाउन असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/operator/routes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {tr('Back to routes', 'रुट सूचीमा फर्कनुहोस्')}
      </Link>

      <QueryView q={routeQ} skeleton={<SkeletonCards count={3} />}>
        {(route) => {
          if (!route) {
            return (
              <EmptyState
                title={tr('Route not found', 'रुट भेटिएन')}
                action={<Link to="/operator/routes"><Button>{tr('All routes', 'सबै रुट')}</Button></Link>}
              />
            );
          }

          const routeStops = route.stopIds
            .map((sid) => stopMap.get(sid))
            .filter((s): s is NonNullable<typeof s> => !!s);

          const fitPoints = routeStops.map((s) => [s.lat, s.lng] as [number, number]);

          const fareRows: { type: PassengerType; label: string }[] = [
            { type: 'regular', label: tr('Regular', 'सामान्य') },
            { type: 'student', label: tr('Student', 'विद्यार्थी') },
            { type: 'senior', label: tr('Senior Citizen', 'जेष्ठ नागरिक') },
          ];

          return (
            <div className="space-y-6">
              <PageHeader
                title={tr(route.name, route.nameNe)}
                subtitle={`${route.distanceKm} km · ${route.durationMin} min · ${tr(`Every ${route.frequencyMin} min`, `हरेक ${route.frequencyMin} मिनेट`)}`}
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={route.active ? 'success' : 'neutral'} dot>
                      {route.active ? tr('Active', 'सक्रिय') : tr('Inactive', 'निष्क्रिय')}
                    </Badge>
                    <Link to={`/operator/schedules?routeId=${route.id}`}>
                      <Button variant="primary" size="sm">
                        <CalendarPlus className="h-4 w-4" />
                        {tr('Create schedule', 'तालिका थप्नुहोस्')}
                      </Button>
                    </Link>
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

              {/* Map + Stops */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <Card title={tr('Route Map & Live Vehicles', 'रुट नक्सा र लाइभ गाडी')} className="lg:col-span-2">
                  <LiveMap
                    height={320}
                    routeIds={[route.id]}
                    stops={routeStops}
                    vehicles={liveVehicles}
                    fitPoints={fitPoints}
                    onVehicleClick={(v) => navigate(`/operator/vehicles/${v.id}`)}
                  />
                </Card>

                <Card title={tr('Stops & Estimated Times', 'स्टप र अनुमानित समय')}>
                  <ol className="space-y-2.5">
                    {routeStops.map((s, idx) => {
                      const mins = Math.round((idx / Math.max(1, routeStops.length - 1)) * route.durationMin);
                      return (
                        <li key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-white/5">
                          <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                            {idx + 1}. {tr(s.name, s.nameNe)}
                          </span>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">+{mins} min</span>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              </div>

              {/* Live Vehicles, Fare Table, Upcoming Trips */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <Card title={tr('Vehicles on Route (Live)', 'रुटमा रहेका गाडीहरू (लाइभ)')}>
                  {liveVehicles.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">{tr('No vehicles assigned to this route.', 'यस रुटमा कुनै गाडी तोकिएको छैन।')}</p>
                  ) : (
                    <div className="space-y-2.5">
                      {liveVehicles.map((v) => (
                        <Link
                          key={v.id}
                          to={`/operator/vehicles/${v.id}`}
                          className="flex items-center justify-between rounded-xl border border-black/5 p-3 transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                        >
                          <div className="flex items-center gap-2.5">
                            <Bus className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{v.plate}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {v.load}/{v.capacity} {tr('pax', 'यात्रु')} · {Math.round(v.speed)} km/h
                              </p>
                            </div>
                          </div>
                          <Badge tone={v.online ? 'success' : statusTone(v.status)} dot>
                            {v.online ? tr('Live', 'लाइभ') : v.status}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                </Card>

                <Card title={tr('Fare Table', 'भाडा तालिका')}>
                  <div className="space-y-2.5">
                    {fareRows.map((row) => {
                      const f = calcFare(route, { type: row.type });
                      return (
                        <div key={row.type} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                          <div className="flex items-center gap-2.5">
                            <Banknote className="h-4 w-4 text-secondary dark:text-blue-300" />
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{row.label}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {tr('Base', 'आधार')}: {npr(f.base, lang)} · {tr('Dist', 'दूरी')}: {npr(f.distance, lang)}
                                {f.discount > 0 ? ` · -${npr(f.discount, lang)}` : ''}
                              </p>
                            </div>
                          </div>
                          <span className="text-base font-extrabold text-primary">{npr(f.perSeat, lang)}</span>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                <Card title={tr('Upcoming Trips', 'आगामी यात्राहरू')}>
                  <QueryView q={tripsQ}>
                    {(trips) =>
                      trips.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">{tr('No upcoming trips.', 'कुनै आगामी यात्रा छैन।')}</p>
                      ) : (
                        <div className="space-y-2.5">
                          {trips.slice(0, 6).map((t) => (
                            <div key={t.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                              <div className="flex items-center gap-2.5">
                                <Clock className="h-4 w-4 text-slate-400" />
                                <div>
                                  <p className="text-sm font-bold text-slate-900 dark:text-white">{fmtTime(t.departure)}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {t.seatsTaken.length}/{t.seatsTotal} {tr('seats', 'सिट')}
                                  </p>
                                </div>
                              </div>
                              <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>
                            </div>
                          ))}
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

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={tr('Edit Route', 'रुट सम्पादन')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" form="edit-route-form" loading={saving}>{tr('Save', 'बचत')}</Button>
          </>
        }
      >
        <form id="edit-route-form" onSubmit={onSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={tr('Route Name (EN)', 'रुट नाम (अंग्रेजी)')} error={errors.name?.message} {...register('name')} />
            <Input label={tr('Route Name (NE)', 'रुट नाम (नेपाली)')} error={errors.nameNe?.message} {...register('nameNe')} />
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
          <div className="flex items-center gap-6">
            <input type="color" className="h-9 w-12 cursor-pointer rounded border border-black/10 bg-transparent" aria-label={tr('Route color', 'रुट रङ')} {...register('color')} />
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="h-4 w-4 accent-primary" {...register('active')} />
              {tr('Route active', 'रुट सक्रिय छ')}
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={saving}
        danger
        title={tr('Delete Route', 'रुट हटाउनुहोस्')}
        message={tr('Are you sure you want to delete this route?', 'के तपाईं यो रुट हटाउन निश्चित हुनुहुन्छ?')}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
