import { useMemo, useState } from 'react';
import { Edit3, Map as MapIcon, Power } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import Input from '@/components/common/Input';
import Modal from '@/components/common/Modal';
import LiveMap from '@/components/map/LiveMap';
import { useQuery } from '@/services/db';
import { listRoutes, listStops, updateRoute } from '@/services/routeService';
import { listUsers, logAudit } from '@/services/adminService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { npr } from '@/utils/format';
import type { Route } from '@/types/route';

const fareSchema = z.object({
  baseFare: z.coerce.number().min(5, 'Min रू 5').max(500, 'Max रू 500'),
  perKm: z.coerce.number().min(0.5, 'Min रू 0.5').max(50, 'Max रू 50'),
});
type FareForm = z.infer<typeof fareSchema>;

export default function Routes() {
  const { tr, lang } = useT();
  const actor = useCurrentUser();
  const [operatorFilter, setOperatorFilter] = useState('');
  const [stopsRoute, setStopsRoute] = useState<Route | null>(null);
  const [editRoute, setEditRoute] = useState<Route | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const routesQ = useQuery(() => listRoutes(), []);
  const stopsQ = useQuery(() => listStops(), []);
  const usersQ = useQuery(() => listUsers({ role: 'operator' }), []);

  const stopMap = useMemo(() => new Map((stopsQ.data ?? []).map((s) => [s.id, s])), [stopsQ.data]);
  const opMap = useMemo(() => new Map((usersQ.data ?? []).map((u) => [u.id, u])), [usersQ.data]);

  const filtered = useMemo(
    () => (routesQ.data ?? []).filter((r) => !operatorFilter || r.operatorId === operatorFilter),
    [routesQ.data, operatorFilter],
  );

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FareForm>({
    resolver: zodResolver(fareSchema),
  });

  const openEdit = (r: Route) => {
    setEditRoute(r);
    reset({ baseFare: r.baseFare, perKm: r.perKm });
  };

  const toggleActive = async (r: Route) => {
    setBusyId(r.id);
    try {
      await updateRoute(r.id, { active: !r.active });
      logAudit(actor.name, `${!r.active ? 'Activated' : 'Deactivated'} route ${r.name}`);
      toast.success(tr('Route updated', 'रुट अद्यावधिक गरियो'), `${r.name} → ${!r.active ? tr('Active', 'सक्रिय') : tr('Inactive', 'निष्क्रिय')}`);
      routesQ.reload();
    } catch (err) {
      toast.error(tr('Update failed', 'अद्यावधिक असफल'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const onSaveFare = async (data: FareForm) => {
    if (!editRoute) return;
    try {
      await updateRoute(editRoute.id, { baseFare: data.baseFare, perKm: data.perKm });
      logAudit(actor.name, `Updated route ${editRoute.name} fare (base रू ${data.baseFare}, per-km रू ${data.perKm})`);
      toast.success(tr('Route fare updated', 'रुट भाडादर अद्यावधिक गरियो'), editRoute.name);
      setEditRoute(null);
      routesQ.reload();
    } catch (err) {
      toast.error(tr('Save failed', 'बचत असफल'), (err as Error).message);
    }
  };

  const columns: Column<Route>[] = useMemo(() => [
    {
      key: 'name',
      header: tr('Route', 'रुट'),
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />
          <div>
            <p className="font-bold text-slate-900 dark:text-white">{lang === 'ne' ? r.nameNe : r.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{r.stopIds.length} {tr('stops', 'बिसौनी')} · {r.distanceKm} km · {r.durationMin} min</p>
          </div>
        </div>
      ),
    },
    {
      key: 'operatorId',
      header: tr('Operator', 'सञ्चालक'),
      render: (r) => <span className="text-sm">{opMap.get(r.operatorId)?.company ?? opMap.get(r.operatorId)?.name ?? r.operatorId}</span>,
    },
    {
      key: 'baseFare',
      header: tr('Fare Info', 'भाडा विवरण'),
      sortValue: (r) => r.baseFare,
      render: (r) => (
        <div className="text-xs">
          <p className="font-bold text-slate-900 dark:text-white">{tr('Base', 'न्यूनतम')}: {npr(r.baseFare, lang)}</p>
          <p className="text-slate-500 dark:text-slate-400">+ {npr(r.perKm, lang)} / km</p>
        </div>
      ),
    },
    {
      key: 'active',
      header: tr('Status', 'स्थिति'),
      sortValue: (r) => (r.active ? 1 : 0),
      render: (r) => <Badge tone={r.active ? 'success' : 'neutral'} dot>{r.active ? tr('Active', 'सक्रिय') : tr('Inactive', 'निष्क्रिय')}</Badge>,
    },
    {
      key: 'actions',
      header: tr('Actions', 'कार्य'),
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={() => setStopsRoute(r)}>
            <MapIcon className="h-3.5 w-3.5" />{tr('Stops', 'बिसौनी')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => openEdit(r)}>
            <Edit3 className="h-3.5 w-3.5" />{tr('Fare', 'भाडा')}
          </Button>
          <Button variant={r.active ? 'ghost' : 'success'} size="sm" loading={busyId === r.id} onClick={() => toggleActive(r)} aria-label={tr('Toggle route active', 'रुट सक्रिय/निष्क्रिय')}>
            <Power className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ], [tr, lang, opMap, busyId]); // eslint-disable-line react-hooks/exhaustive-deps

  const modalStops = stopsRoute ? stopsRoute.stopIds.map((sid) => stopMap.get(sid)).filter((s): s is NonNullable<typeof s> => !!s) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Routes Network', 'रुट सञ्जाल')}
        subtitle={tr('सञ्चालित यातायात रुटहरू · Manage route activation, stops & base fares', 'सञ्चालित यातायात रुटहरू')}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        loading={routesQ.loading}
        searchText={(r) => `${r.name} ${r.nameNe} ${opMap.get(r.operatorId)?.company ?? ''}`}
        emptyTitle={tr('No routes found', 'कुनै रुट भेटिएन')}
        toolbar={
          <Select
            aria-label={tr('Filter by operator', 'सञ्चालक अनुसार')}
            value={operatorFilter}
            onChange={(e) => setOperatorFilter(e.target.value)}
            placeholder={tr('All operators', 'सबै सञ्चालक')}
            options={(usersQ.data ?? []).map((o) => ({ value: o.id, label: o.company ?? o.name }))}
          />
        }
      />

      <Modal
        open={!!stopsRoute}
        onClose={() => setStopsRoute(null)}
        title={stopsRoute ? `${stopsRoute.name} — ${tr('Stops & Map', 'बिसौनी र नक्सा')}` : ''}
        size="lg"
        footer={<Button variant="outline" onClick={() => setStopsRoute(null)}>{tr('Close', 'बन्द गर्नुहोस्')}</Button>}
      >
        {stopsRoute && (
          <div className="space-y-4">
            <LiveMap
              routeIds={[stopsRoute.id]}
              stops={modalStops}
              fitPoints={modalStops.map((s) => [s.lat, s.lng])}
              height={260}
            />
            <div className="flex flex-wrap gap-2">
              {modalStops.map((s, idx) => (
                <Badge key={s.id} tone="secondary">
                  {idx + 1}. {lang === 'ne' ? s.nameNe : s.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!editRoute}
        onClose={() => setEditRoute(null)}
        title={editRoute ? `${tr('Edit Fare', 'भाडा सम्पादन')}: ${editRoute.name}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditRoute(null)}>{tr('Cancel', 'रद्द गर्नुहोस्')}</Button>
            <Button type="submit" form="route-fare-form" loading={isSubmitting}>{tr('Save', 'बचत गर्नुहोस्')}</Button>
          </>
        }
      >
        <form id="route-fare-form" onSubmit={handleSubmit(onSaveFare)} className="space-y-4">
          <Input label={tr('Base Fare (रू)', 'न्यूनतम भाडा (रू)')} type="number" step="1" error={errors.baseFare?.message} {...register('baseFare')} />
          <Input label={tr('Per-km Rate (रू)', 'प्रति किमी दर (रू)')} type="number" step="0.1" error={errors.perKm?.message} {...register('perKm')} />
        </form>
      </Modal>
    </div>
  );
}
