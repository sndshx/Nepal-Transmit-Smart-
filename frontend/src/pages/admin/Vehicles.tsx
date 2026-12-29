import { useMemo, useState } from 'react';
import { MapPin, Trash2, Wrench, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import LiveMap from '@/components/map/LiveMap';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useQuery } from '@/services/db';
import { deleteVehicle, listVehicles, updateVehicle } from '@/services/vehicleService';
import { listUsers, logAudit } from '@/services/adminService';
import { listRoutes } from '@/services/routeService';
import { useLiveVehicles } from '@/store/fleetStore';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import type { Vehicle, VehicleStatus } from '@/types/vehicle';

export default function Vehicles() {
  const { tr } = useT();
  const actor = useCurrentUser();
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('');
  const [mapVehicle, setMapVehicle] = useState<Vehicle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const vehiclesQ = useQuery(() => listVehicles(), []);
  const usersQ = useQuery(() => listUsers(), []);
  const routesQ = useQuery(() => listRoutes(), []);
  const liveVehicles = useLiveVehicles();

  const userMap = useMemo(() => new Map((usersQ.data ?? []).map((u) => [u.id, u])), [usersQ.data]);
  const routeMap = useMemo(() => new Map((routesQ.data ?? []).map((r) => [r.id, r])), [routesQ.data]);
  const operators = useMemo(() => (usersQ.data ?? []).filter((u) => u.role === 'operator'), [usersQ.data]);

  const filtered = useMemo(() => {
    return (vehiclesQ.data ?? []).filter((v) => {
      if (statusFilter && v.status !== statusFilter) return false;
      if (typeFilter && v.type !== typeFilter) return false;
      if (operatorFilter && v.operatorId !== operatorFilter) return false;
      return true;
    });
  }, [vehiclesQ.data, statusFilter, typeFilter, operatorFilter]);

  const toggleStatus = async (v: Vehicle) => {
    const next: VehicleStatus = v.status === 'maintenance' ? 'active' : 'maintenance';
    setBusyId(v.id);
    try {
      await updateVehicle(v.id, { status: next });
      logAudit(actor.name, `Set vehicle ${v.plate} status to ${next}`);
      toast.success(tr('Vehicle status updated', 'सवारी स्थिति अद्यावधिक गरियो'), `${v.plate} → ${next}`);
      vehiclesQ.reload();
    } catch (err) {
      toast.error(tr('Update failed', 'अद्यावधिक असफल'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteVehicle(deleteTarget.id);
      logAudit(actor.name, `Deleted vehicle ${deleteTarget.plate}`);
      toast.success(tr('Vehicle removed', 'सवारी साधन हटाइयो'), deleteTarget.plate);
      setDeleteTarget(null);
      vehiclesQ.reload();
    } catch (err) {
      toast.error(tr('Delete failed', 'हटाउन असफल'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const columns: Column<Vehicle>[] = useMemo(() => [
    {
      key: 'plate',
      header: tr('Vehicle', 'सवारी'),
      sortValue: (v) => v.plate,
      render: (v) => (
        <div className="flex items-center gap-2.5">
          <VehicleIcon type={v.type} className="h-7 w-11 shrink-0" />
          <div>
            <p className="font-bold text-slate-900 dark:text-white">{v.plate}</p>
            <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{v.type} · {v.year}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'operatorId',
      header: tr('Operator', 'सञ्चालक'),
      render: (v) => {
        const op = userMap.get(v.operatorId);
        return <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{op?.company ?? op?.name ?? v.operatorId}</span>;
      },
    },
    {
      key: 'routeId',
      header: tr('Route', 'रुट'),
      render: (v) => <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{routeMap.get(v.routeId)?.name ?? v.routeId}</span>,
    },
    {
      key: 'driverId',
      header: tr('Driver', 'चालक'),
      render: (v) => <span className="text-xs text-slate-600 dark:text-slate-300">{v.driverId ? (userMap.get(v.driverId)?.name ?? v.driverId) : tr('Unassigned', 'नतोकिएको')}</span>,
    },
    {
      key: 'load',
      header: tr('Load', 'भार'),
      sortValue: (v) => v.load,
      render: (v) => <span className="font-semibold">{v.load} / {v.capacity}</span>,
    },
    {
      key: 'status',
      header: tr('Status', 'स्थिति'),
      sortValue: (v) => v.status,
      render: (v) => <Badge tone={statusTone(v.status)} dot>{v.status}</Badge>,
    },
    {
      key: 'actions',
      header: tr('Actions', 'कार्य'),
      render: (v) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" aria-label={tr('View on map', 'नक्सामा हेर्नुहोस्')} onClick={() => setMapVehicle(v)}>
            <MapPin className="h-4 w-4 text-primary" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            loading={busyId === v.id}
            onClick={() => toggleStatus(v)}
          >
            {v.status === 'maintenance' ? <><CheckCircle2 className="h-3.5 w-3.5 text-success" />{tr('Activate', 'सक्रिय')}</> : <><Wrench className="h-3.5 w-3.5 text-amber-600" />{tr('Maint.', 'मर्मत')}</>}
          </Button>
          <Button variant="ghost" size="sm" aria-label={tr('Delete vehicle', 'सवारी हटाउनुहोस्')} onClick={() => setDeleteTarget(v)}>
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        </div>
      ),
    },
  ], [tr, userMap, routeMap, busyId]); // eslint-disable-line react-hooks/exhaustive-deps

  const mapFocused = mapVehicle ? liveVehicles.filter((lv) => lv.id === mapVehicle.id) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('All Fleet Vehicles', 'सबै सवारी साधनहरू')}
        subtitle={tr('सञ्चालक अनुसार सवारी सूची · Monitor status, load & live GPS location', 'सञ्चालक अनुसार सवारी सूची')}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(v) => v.id}
        loading={vehiclesQ.loading}
        searchText={(v) => `${v.plate} ${v.type} ${userMap.get(v.operatorId)?.company ?? ''} ${routeMap.get(v.routeId)?.name ?? ''}`}
        emptyTitle={tr('No vehicles found', 'कुनै सवारी साधन भेटिएन')}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label={tr('Filter by status', 'स्थिति अनुसार')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder={tr('All statuses', 'सबै स्थिति')}
              options={[
                { value: 'active', label: tr('Active', 'सक्रिय') },
                { value: 'idle', label: tr('Idle', 'निष्क्रिय') },
                { value: 'maintenance', label: tr('Maintenance', 'मर्मत') },
              ]}
            />
            <Select
              aria-label={tr('Filter by type', 'प्रकार अनुसार')}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder={tr('All types', 'सबै प्रकार')}
              options={[
                { value: 'bus', label: tr('Bus', 'बस') },
                { value: 'microbus', label: tr('Microbus', 'माइक्रोबस') },
                { value: 'tempo', label: tr('Safa Tempo', 'सफा टेम्पो') },
              ]}
            />
            <Select
              aria-label={tr('Filter by operator', 'सञ्चालक अनुसार')}
              value={operatorFilter}
              onChange={(e) => setOperatorFilter(e.target.value)}
              placeholder={tr('All operators', 'सबै सञ्चालक')}
              options={operators.map((o) => ({ value: o.id, label: o.company ?? o.name }))}
            />
          </div>
        }
      />

      <Modal
        open={!!mapVehicle}
        onClose={() => setMapVehicle(null)}
        title={mapVehicle ? `${mapVehicle.plate} — ${tr('Live Location', 'लाइभ स्थान')}` : ''}
        size="lg"
        footer={<Button variant="outline" onClick={() => setMapVehicle(null)}>{tr('Close', 'बन्द गर्नुहोस्')}</Button>}
      >
        {mapVehicle && (
          <div className="space-y-3">
            <LiveMap
              vehicles={mapFocused}
              routeIds={[mapVehicle.routeId]}
              center={[mapFocused[0]?.lat ?? mapVehicle.lat, mapFocused[0]?.lng ?? mapVehicle.lng]}
              zoom={14}
              followVehicleId={mapVehicle.id}
              height={320}
            />
            <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>{tr('Route', 'रुट')}: <strong>{routeMap.get(mapVehicle.routeId)?.name ?? mapVehicle.routeId}</strong></span>
              <span>{tr('Current Load', 'हालको भार')}: <strong>{mapFocused[0]?.load ?? mapVehicle.load} / {mapVehicle.capacity}</strong></span>
              <span>{tr('Speed', 'गति')}: <strong>{Math.round(mapFocused[0]?.speed ?? mapVehicle.speed)} km/h</strong></span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        danger
        loading={!!busyId}
        title={tr('Delete Vehicle', 'सवारी साधन हटाउनुहोस्')}
        message={tr(`Are you sure you want to remove ${deleteTarget?.plate}? This cannot be undone.`, `के तपाईं ${deleteTarget?.plate} हटाउन निश्चित हुनुहुन्छ?`)}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
