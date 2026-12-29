import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Download } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import { ErrorState } from '@/components/common/EmptyState';
import FleetTable from '@/components/operator/FleetTable';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as vehicleService from '@/services/vehicleService';
import * as routeService from '@/services/routeService';
import { toast } from '@/store/notificationStore';
import { exportCsv } from '@/utils/csvExport';
import { useT } from '@/i18n';
import type { Vehicle } from '@/types/vehicle';

const vehicleSchema = z.object({
  plate: z.string().min(4, 'Plate number is required'),
  type: z.enum(['microbus', 'tempo', 'bus']),
  capacity: z.coerce.number().int().min(4, 'Min 4 seats').max(80, 'Max 80 seats'),
  routeId: z.string().min(1, 'Select a route'),
  year: z.coerce.number().int().min(1995).max(new Date().getFullYear() + 1),
  accessible: z.boolean(),
  womenSafe: z.boolean(),
  status: z.enum(['active', 'idle', 'maintenance']),
  insuranceExpiry: z.string().min(1, 'Insurance expiry is required'),
  nextService: z.string().min(1, 'Next service date is required'),
});

type VehicleForm = z.infer<typeof vehicleSchema>;

export default function OperatorVehicles() {
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr } = useT();
  const navigate = useNavigate();

  const vehiclesQ = useQuery(() => vehicleService.listVehicles({ operatorId }), [operatorId]);
  const routesQ = useQuery(() => routeService.listRoutes({ operatorId }), [operatorId]);
  const driversQ = useQuery(() => vehicleService.listDrivers({ operatorId }), [operatorId]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VehicleForm>({
    resolver: zodResolver(vehicleSchema),
  });

  const routeOptions = useMemo(
    () => (routesQ.data ?? []).map((r) => ({ value: r.id, label: tr(r.name, r.nameNe) })),
    [routesQ.data, tr],
  );

  const openAdd = () => {
    setEditing(null);
    const today = new Date().toISOString().slice(0, 10);
    const nextMonth = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    const nextYear = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
    reset({
      plate: '',
      type: 'bus',
      capacity: 32,
      routeId: routesQ.data?.[0]?.id ?? '',
      year: new Date().getFullYear(),
      accessible: false,
      womenSafe: true,
      status: 'active',
      insuranceExpiry: nextYear,
      nextService: nextMonth || today,
    });
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditing(v);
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
    setModalOpen(true);
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await vehicleService.updateVehicle(editing.id, values);
        toast.success(tr('Vehicle updated', 'गाडी अद्यावधिक भयो'));
      } else {
        await vehicleService.createVehicle({
          ...values,
          operatorId,
          lastService: new Date().toISOString().slice(0, 10),
        });
        toast.success(tr('Vehicle added', 'गाडी थपियो'));
      }
      setModalOpen(false);
    } catch (e) {
      toast.error(tr('Failed to save vehicle', 'गाडी बचत गर्न असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  });

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await vehicleService.deleteVehicle(deleting.id);
      toast.success(tr('Vehicle removed', 'गाडी हटाइयो'));
      setDeleting(null);
    } catch (e) {
      toast.error(tr('Failed to delete vehicle', 'गाडी हटाउन असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const rows = (vehiclesQ.data ?? []).map((v) => ({
      Plate: v.plate,
      Type: v.type,
      Year: v.year,
      Capacity: v.capacity,
      Load: v.load,
      Status: v.status,
      Accessible: v.accessible ? 'Yes' : 'No',
      WomenSafe: v.womenSafe ? 'Yes' : 'No',
      InsuranceExpiry: v.insuranceExpiry,
      NextService: v.nextService,
    }));
    if (!rows.length) {
      toast.info(tr('Nothing to export', 'निर्यात गर्न डेटा छैन'));
      return;
    }
    exportCsv('fleet-vehicles.csv', rows);
    toast.success(tr('CSV exported', 'CSV निर्यात भयो'));
  };

  if (vehiclesQ.error) {
    return <ErrorState message={vehiclesQ.error} onRetry={vehiclesQ.reload} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Fleet Vehicles', 'फ्लीट गाडीहरू')}
        subtitle={tr('Manage your buses, microbuses, and tempos', 'तपाईंका बस, माइक्रो र टेम्पो व्यवस्थापन गर्नुहोस्')}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4" />
              {tr('Export CSV', 'CSV निर्यात')}
            </Button>
            <Button variant="primary" onClick={openAdd}>
              <Plus className="h-4 w-4" />
              {tr('Add vehicle', 'गाडी थप्नुहोस्')}
            </Button>
          </div>
        }
      />

      <FleetTable
        vehicles={vehiclesQ.data}
        routes={routesQ.data}
        drivers={driversQ.data}
        loading={vehiclesQ.loading && !vehiclesQ.data}
        onRowClick={(v) => navigate(`/operator/vehicles/${v.id}`)}
        onEdit={openEdit}
        onDelete={setDeleting}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? tr('Edit Vehicle', 'गाडी सम्पादन') : tr('Add Vehicle', 'नयाँ गाडी थप्नुहोस्')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {tr('Cancel', 'रद्द गर्नुहोस्')}
            </Button>
            <Button type="submit" form="vehicle-form" loading={saving}>
              {editing ? tr('Save changes', 'परिवर्तन बचत गर्नुहोस्') : tr('Create vehicle', 'गाडी थप्नुहोस्')}
            </Button>
          </>
        }
      >
        <form id="vehicle-form" onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label={tr('Plate Number', 'नम्बर प्लेट')} placeholder="Ba 2 Kha 4521" error={errors.plate?.message} {...register('plate')} />
          <Select
            label={tr('Vehicle Type', 'गाडीको प्रकार')}
            error={errors.type?.message}
            options={[
              { value: 'bus', label: tr('Bus', 'बस') },
              { value: 'microbus', label: tr('Microbus', 'माइक्रोबस') },
              { value: 'tempo', label: tr('Tempo', 'टेम्पो') },
            ]}
            {...register('type')}
          />
          <Input label={tr('Capacity (seats)', 'क्षमता (सिट)')} type="number" error={errors.capacity?.message} {...register('capacity')} />
          <Input label={tr('Model Year', 'निर्माण वर्ष')} type="number" error={errors.year?.message} {...register('year')} />
          <Select
            label={tr('Assigned Route', 'तोकिएको रुट')}
            placeholder={tr('Select route...', 'रुट छान्नुहोस्...')}
            options={routeOptions}
            error={errors.routeId?.message}
            {...register('routeId')}
          />
          <Select
            label={tr('Status', 'स्थिति')}
            error={errors.status?.message}
            options={[
              { value: 'active', label: tr('Active', 'सक्रिय') },
              { value: 'idle', label: tr('Idle', 'निष्क्रिय') },
              { value: 'maintenance', label: tr('Maintenance', 'मर्मत') },
            ]}
            {...register('status')}
          />
          <Input label={tr('Insurance Expiry', 'बीमा म्याद')} type="date" error={errors.insuranceExpiry?.message} {...register('insuranceExpiry')} />
          <Input label={tr('Next Service Date', 'अर्को सर्भिस मिति')} type="date" error={errors.nextService?.message} {...register('nextService')} />
          <div className="flex flex-wrap gap-6 pt-2 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <input type="checkbox" className="h-4 w-4 rounded accent-primary" {...register('accessible')} />
              {tr('Wheelchair accessible', 'ह्वीलचेयर मैत्री')}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <input type="checkbox" className="h-4 w-4 rounded accent-primary" {...register('womenSafe')} />
              {tr('Women-safe certified', 'महिला सुरक्षित')}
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
        title={tr('Delete Vehicle', 'गाडी हटाउनुहोस्')}
        message={tr(
          `Are you sure you want to remove ${deleting?.plate ?? ''}? This action cannot be undone.`,
          `के तपाईं ${deleting?.plate ?? ''} हटाउन निश्चित हुनुहुन्छ? यो कार्य पूर्ववत गर्न सकिँदैन।`,
        )}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
