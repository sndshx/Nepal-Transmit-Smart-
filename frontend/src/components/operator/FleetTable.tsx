import { useMemo, useState, type ReactNode } from 'react';
import { Edit2, Trash2, Accessibility, ShieldCheck } from 'lucide-react';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Select from '@/components/common/Select';
import Button from '@/components/common/Button';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useT } from '@/i18n';
import { fmtDate } from '@/utils/format';
import type { Vehicle, VehicleStatus } from '@/types/vehicle';
import type { Route } from '@/types/route';
import type { User } from '@/types/user';

interface FleetTableProps {
  vehicles: Vehicle[] | undefined;
  routes?: Route[];
  drivers?: User[];
  loading?: boolean;
  onRowClick?: (v: Vehicle) => void;
  onEdit?: (v: Vehicle) => void;
  onDelete?: (v: Vehicle) => void;
  toolbarExtra?: ReactNode;
}

export default function FleetTable({
  vehicles,
  routes = [],
  drivers = [],
  loading,
  onRowClick,
  onEdit,
  onDelete,
  toolbarExtra,
}: FleetTableProps) {
  const { tr } = useT();
  const [statusFilter, setStatusFilter] = useState<'all' | VehicleStatus>('all');

  const routeMap = useMemo(() => new Map(routes.map((r) => [r.id, r])), [routes]);
  const driverMap = useMemo(() => new Map(drivers.map((d) => [d.id, d])), [drivers]);

  const filtered = useMemo(() => {
    if (!vehicles) return undefined;
    if (statusFilter === 'all') return vehicles;
    return vehicles.filter((v) => v.status === statusFilter);
  }, [vehicles, statusFilter]);

  const columns = useMemo<Column<Vehicle>[]>(() => {
    const cols: Column<Vehicle>[] = [
      {
        key: 'plate',
        header: tr('Vehicle', 'गाडी'),
        sortValue: (v) => v.plate,
        render: (v) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <VehicleIcon type={v.type} className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                <span>{v.plate}</span>
                {v.accessible && <Accessibility className="h-3.5 w-3.5 text-secondary dark:text-blue-300" aria-label={tr('Accessible', 'अपाङ्गमैत्री')} />}
                {v.womenSafe && <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-label={tr('Women safe', 'महिला सुरक्षित')} />}
              </div>
              <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                {v.type} · {v.year}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'routeId',
        header: tr('Route', 'रुट'),
        sortValue: (v) => routeMap.get(v.routeId)?.name ?? '',
        render: (v) => {
          const r = routeMap.get(v.routeId);
          return r ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} aria-hidden />
              {tr(r.name, r.nameNe)}
            </span>
          ) : (
            <span className="text-slate-400">—</span>
          );
        },
      },
      {
        key: 'driverId',
        header: tr('Driver', 'चालक'),
        sortValue: (v) => (v.driverId ? driverMap.get(v.driverId)?.name ?? '' : ''),
        render: (v) => {
          const d = v.driverId ? driverMap.get(v.driverId) : undefined;
          return d ? (
            <span className="font-medium text-slate-700 dark:text-slate-200">{d.name}</span>
          ) : (
            <span className="text-xs italic text-slate-400">{tr('Unassigned', 'तोकिएको छैन')}</span>
          );
        },
      },
      {
        key: 'capacity',
        header: tr('Load / Cap', 'यात्रु / क्षमता'),
        sortValue: (v) => v.capacity,
        render: (v) => (
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {v.load}/{v.capacity}
          </span>
        ),
      },
      {
        key: 'status',
        header: tr('Status', 'स्थिति'),
        sortValue: (v) => v.status,
        render: (v) => (
          <Badge tone={statusTone(v.status)} dot>
            {v.status === 'active'
              ? tr('Active', 'सक्रिय')
              : v.status === 'idle'
                ? tr('Idle', 'निष्क्रिय')
                : tr('Maintenance', 'मर्मत')}
          </Badge>
        ),
      },
      {
        key: 'nextService',
        header: tr('Next Service', 'अर्को सर्भिस'),
        sortValue: (v) => v.nextService,
        render: (v) => <span className="text-xs text-slate-600 dark:text-slate-300">{fmtDate(v.nextService)}</span>,
      },
    ];

    if (onEdit || onDelete) {
      cols.push({
        key: 'actions',
        header: tr('Actions', 'कार्य'),
        className: 'text-right',
        render: (v) => (
          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={tr('Edit vehicle', 'गाडी सम्पादन')}
                onClick={() => onEdit(v)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger/10"
                aria-label={tr('Delete vehicle', 'गाडी हटाउनुहोस्')}
                onClick={() => onDelete(v)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
      });
    }

    return cols;
  }, [tr, routeMap, driverMap, onEdit, onDelete]);

  return (
    <DataTable
      columns={columns}
      rows={filtered}
      rowKey={(v) => v.id}
      loading={loading}
      onRowClick={onRowClick}
      searchText={(v) => `${v.plate} ${v.type} ${routeMap.get(v.routeId)?.name ?? ''} ${v.driverId ? driverMap.get(v.driverId)?.name ?? '' : ''}`}
      emptyTitle={tr('No vehicles found', 'कुनै गाडी भेटिएन')}
      emptyMessage={tr('Add a vehicle to start managing your fleet.', 'फ्लीट व्यवस्थापन गर्न गाडी थप्नुहोस्।')}
      toolbar={
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40">
            <Select
              aria-label={tr('Filter by status', 'स्थिति अनुसार छान्नुहोस्')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | VehicleStatus)}
              options={[
                { value: 'all', label: tr('All statuses', 'सबै स्थिति') },
                { value: 'active', label: tr('Active', 'सक्रिय') },
                { value: 'idle', label: tr('Idle', 'निष्क्रिय') },
                { value: 'maintenance', label: tr('Maintenance', 'मर्मत') },
              ]}
            />
          </div>
          {toolbarExtra}
        </div>
      }
    />
  );
}
