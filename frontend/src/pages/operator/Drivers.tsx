import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Edit2, Trash2, Star, Info } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import { ErrorState } from '@/components/common/EmptyState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as vehicleService from '@/services/vehicleService';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { initials, validNepalPhone, normalizePhone } from '@/utils/format';
import type { User } from '@/types/user';

const driverSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  phone: z.string().refine(validNepalPhone, 'Enter a valid Nepal phone (+977 98XXXXXXXX)'),
  city: z.string().min(2, 'City is required'),
  licenseNo: z.string().min(4, 'License number is required'),
});
type DriverForm = z.infer<typeof driverSchema>;

export default function OperatorDrivers() {
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr } = useT();
  const navigate = useNavigate();

  const driversQ = useQuery(() => vehicleService.listDrivers({ operatorId }), [operatorId]);
  const vehiclesQ = useQuery(() => vehicleService.listVehicles({ operatorId }), [operatorId]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DriverForm>({
    resolver: zodResolver(driverSchema),
  });

  const vehicleByDriver = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of vehiclesQ.data ?? []) {
      if (v.driverId) map.set(v.driverId, v.plate);
    }
    return map;
  }, [vehiclesQ.data]);

  const openAdd = () => {
    setEditing(null);
    reset({ name: '', phone: '+977 98', city: 'Kathmandu', licenseNo: '' });
    setModalOpen(true);
  };

  const openEdit = (d: User) => {
    setEditing(d);
    reset({ name: d.name, phone: d.phone, city: d.city, licenseNo: d.licenseNo ?? '' });
    setModalOpen(true);
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      const phone = normalizePhone(values.phone);
      if (editing) {
        await vehicleService.updateDriver(editing.id, { ...values, phone });
        toast.success(tr('Driver updated', 'चालक अद्यावधिक भयो'));
      } else {
        await vehicleService.createDriver({ ...values, phone, operatorId });
        toast.success(
          tr('Driver added (pending approval)', 'चालक थपियो (स्वीकृति बाँकी)'),
          tr('Needs admin approval before they can log in.', 'लगइन गर्नु अघि व्यवस्थापकको स्वीकृति आवश्यक छ।'),
        );
      }
      setModalOpen(false);
    } catch (e) {
      toast.error(tr('Failed to save driver', 'चालक बचत गर्न असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  });

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await vehicleService.deleteDriver(deleting.id);
      toast.success(tr('Driver removed', 'चालक हटाइयो'));
      setDeleting(null);
    } catch (e) {
      toast.error(tr('Failed to remove driver', 'चालक हटाउन असफल'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo<Column<User>[]>(
    () => [
      {
        key: 'name',
        header: tr('Driver', 'चालक'),
        sortValue: (d) => d.name,
        render: (d) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-xs font-extrabold text-secondary dark:text-blue-300">
              {initials(d.name)}
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{d.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{d.phone}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'licenseNo',
        header: tr('License', 'लाइसेन्स'),
        sortValue: (d) => d.licenseNo ?? '',
        render: (d) => <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">{d.licenseNo ?? '—'}</span>,
      },
      {
        key: 'vehicle',
        header: tr('Assigned Vehicle', 'तोकिएको गाडी'),
        render: (d) => {
          const plate = vehicleByDriver.get(d.id);
          return plate ? (
            <span className="font-semibold text-slate-800 dark:text-slate-200">{plate}</span>
          ) : (
            <span className="text-xs italic text-slate-400">{tr('Unassigned', 'तोकिएको छैन')}</span>
          );
        },
      },
      {
        key: 'rating',
        header: tr('Rating', 'रेटिङ'),
        sortValue: (d) => d.rating ?? 0,
        render: (d) => (
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            {d.rating ? d.rating.toFixed(1) : '—'}
          </span>
        ),
      },
      {
        key: 'status',
        header: tr('Status', 'स्थिति'),
        sortValue: (d) => d.status,
        render: (d) => <Badge tone={statusTone(d.status)} dot>{d.status}</Badge>,
      },
      {
        key: 'actions',
        header: tr('Actions', 'कार्य'),
        className: 'text-right',
        render: (d) => (
          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" aria-label={tr('Edit driver', 'चालक सम्पादन')} onClick={() => openEdit(d)}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-danger hover:bg-danger/10"
              aria-label={tr('Delete driver', 'चालक हटाउनुहोस्')}
              onClick={() => setDeleting(d)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [tr, vehicleByDriver],
  );

  if (driversQ.error) {
    return <ErrorState message={driversQ.error} onRetry={driversQ.reload} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Drivers', 'चालकहरू')}
        subtitle={tr('Manage drivers, licenses, and vehicle assignments', 'चालक, लाइसेन्स र गाडी बाँडफाँड व्यवस्थापन गर्नुहोस्')}
        actions={
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            {tr('Add driver', 'चालक थप्नुहोस्')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={driversQ.data}
        rowKey={(d) => d.id}
        loading={driversQ.loading && !driversQ.data}
        onRowClick={(d) => navigate(`/operator/drivers/${d.id}`)}
        searchText={(d) => `${d.name} ${d.phone} ${d.licenseNo ?? ''} ${d.city}`}
        emptyTitle={tr('No drivers yet', 'अझै चालक छैनन्')}
        emptyMessage={tr('Add a driver to assign them to your fleet.', 'आफ्नो गाडीमा तोक्न चालक थप्नुहोस्।')}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? tr('Edit Driver', 'चालक सम्पादन') : tr('Add Driver', 'नयाँ चालक थप्नुहोस्')}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" form="driver-form" loading={saving}>
              {editing ? tr('Save changes', 'बचत गर्नुहोस्') : tr('Create driver', 'चालक थप्नुहोस्')}
            </Button>
          </>
        }
      >
        {!editing && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-warning/15 p-3 text-xs font-medium text-amber-800 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <span>{tr('Needs admin approval before they can log in.', 'लगइन गर्नु अघि व्यवस्थापकको स्वीकृति आवश्यक छ।')}</span>
          </div>
        )}
        <form id="driver-form" onSubmit={onSubmit} className="space-y-4">
          <Input label={tr('Full Name', 'पूरा नाम')} placeholder="Ramesh Shrestha" error={errors.name?.message} {...register('name')} />
          <Input label={tr('Phone Number', 'फोन नम्बर')} placeholder="+977 98XXXXXXXX" error={errors.phone?.message} {...register('phone')} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={tr('City', 'सहर')} placeholder="Kathmandu" error={errors.city?.message} {...register('city')} />
            <Input label={tr('License No.', 'लाइसेन्स नं.')} placeholder="BA-03-0123456" error={errors.licenseNo?.message} {...register('licenseNo')} />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={saving}
        danger
        title={tr('Remove Driver', 'चालक हटाउनुहोस्')}
        message={tr(
          `Remove ${deleting?.name ?? ''} from your drivers list?`,
          `के तपाईं ${deleting?.name ?? ''} लाई चालक सूचीबाट हटाउन चाहनुहुन्छ?`,
        )}
        confirmLabel={tr('Remove', 'हटाउनुहोस्')}
      />
    </div>
  );
}
