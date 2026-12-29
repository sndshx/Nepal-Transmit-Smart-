import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { deleteShift, listDrivers, listRoster, listVehicles, saveShift } from '@/services/vehicleService';
import type { RosterShift } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import RosterCalendar, { type ShiftSlot } from '@/components/operator/RosterCalendar';

const schema = z.object({
  date: z.string().min(1, 'Select date'),
  shift: z.enum(['morning', 'day', 'evening']),
  driverId: z.string().min(1, 'Select a driver'),
  vehicleId: z.string().min(1, 'Select a vehicle'),
});
type FormValues = z.infer<typeof schema>;

function mondayOf(d: Date) {
  const res = new Date(d);
  const day = res.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  res.setDate(res.getDate() + diff);
  res.setHours(0, 0, 0, 0);
  return res;
}

export default function Roster() {
  const { tr } = useT();
  const user = useCurrentUser();
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RosterShift | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RosterShift | null>(null);
  const [conflictErr, setConflictErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const q = useQuery(async () => {
    const [shifts, drivers, vehicles] = await Promise.all([
      listRoster(),
      listDrivers({ operatorId: user.id }),
      listVehicles({ operatorId: user.id }),
    ]);
    return { shifts, drivers, vehicles };
  }, [user.id]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openAdd = (date?: string, shift?: ShiftSlot) => {
    setEditing(null);
    setConflictErr(null);
    reset({
      date: date ?? new Date().toISOString().slice(0, 10),
      shift: shift ?? 'morning',
      driverId: q.data?.drivers[0]?.id ?? '',
      vehicleId: q.data?.vehicles[0]?.id ?? '',
    });
    setModalOpen(true);
  };

  const openEdit = (s: RosterShift) => {
    setEditing(s);
    setConflictErr(null);
    reset({
      date: s.date,
      shift: s.shift,
      driverId: s.driverId,
      vehicleId: s.vehicleId,
    });
    setModalOpen(true);
  };

  const onSubmit = async (vals: FormValues) => {
    setConflictErr(null);
    const conflict = (q.data?.shifts ?? []).find(
      (s) => s.id !== editing?.id && s.date === vals.date && s.shift === vals.shift && s.driverId === vals.driverId,
    );
    if (conflict) {
      const msg = tr('Driver is already booked on this date and shift.', 'यो चालक सोही मिति र शिफ्टमा पहिले नै तोकिएको छ।');
      setConflictErr(msg);
      toast.error(msg);
      return;
    }
    try {
      await saveShift({ id: editing?.id, ...vals });
      toast.success(editing ? tr('Shift updated', 'शिफ्ट अद्यावधिक भयो') : tr('Shift assigned', 'शिफ्ट तोकियो'));
      setModalOpen(false);
    } catch {
      toast.error(tr('Failed to save shift', 'शिफ्ट सुरक्षित गर्न सकिएन'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteShift(deleteTarget.id);
      toast.info(tr('Shift removed', 'शिफ्ट हटाइयो'));
      setDeleteTarget(null);
      setModalOpen(false);
    } catch {
      toast.error(tr('Failed to remove shift', 'शिफ्ट हटाउन सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Driver roster', 'चालक रोस्टर')}
        subtitle={tr('साप्ताहिक शिफ्ट र सवारी बाँडफाँड', 'Weekly shift schedule across morning, day and evening slots')}
        actions={
          <Button onClick={() => openAdd()}>
            <Plus className="h-4 w-4" /> {tr('Assign shift', 'शिफ्ट थप्नुहोस्')}
          </Button>
        }
      />

      <QueryView q={q}>
        {({ shifts, drivers, vehicles }) => (
          <RosterCalendar
            shifts={shifts}
            weekStart={weekStart}
            drivers={drivers}
            vehicles={vehicles}
            onPrevWeek={() => setWeekStart((w) => { const n = new Date(w); n.setDate(n.getDate() - 7); return n; })}
            onNextWeek={() => setWeekStart((w) => { const n = new Date(w); n.setDate(n.getDate() + 7); return n; })}
            onToday={() => setWeekStart(mondayOf(new Date()))}
            onAddClick={(date, shift) => openAdd(date, shift)}
            onEditShift={openEdit}
          />
        )}
      </QueryView>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? tr('Edit shift', 'शिफ्ट सम्पादन') : tr('Assign shift', 'शिफ्ट तोक्नुहोस्')}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {conflictErr && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">
              {conflictErr}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input type="date" label={tr('Date', 'मिति')} error={errors.date?.message} {...register('date')} />
            <Select
              label={tr('Shift', 'शिफ्ट')}
              options={[
                { value: 'morning', label: tr('Morning (05:30–11:30)', 'बिहान') },
                { value: 'day', label: tr('Day (11:30–17:30)', 'दिउँसो') },
                { value: 'evening', label: tr('Evening (17:30–22:30)', 'बेलुका') },
              ]}
              error={errors.shift?.message}
              {...register('shift')}
            />
          </div>
          <Select
            label={tr('Driver', 'चालक')}
            options={(q.data?.drivers ?? []).map((d) => ({ value: d.id, label: d.name }))}
            error={errors.driverId?.message}
            {...register('driverId')}
          />
          <Select
            label={tr('Vehicle', 'सवारी')}
            options={(q.data?.vehicles ?? []).map((v) => ({ value: v.id, label: `${v.plate} (${v.type})` }))}
            error={errors.vehicleId?.message}
            {...register('vehicleId')}
          />
          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <Button type="button" variant="danger" size="sm" onClick={() => setDeleteTarget(editing)}>
                <Trash2 className="h-4 w-4" /> {tr('Remove', 'हटाउनुहोस्')}
              </Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
              <Button type="submit" loading={isSubmitting}>{tr('Save shift', 'सुरक्षित गर्नुहोस्')}</Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={busy}
        danger
        title={tr('Remove shift?', 'शिफ्ट हटाउने?')}
        message={tr('This driver will be unassigned from this shift.', 'यो चालक यस शिफ्टबाट हटाइनेछ।')}
        confirmLabel={tr('Remove', 'हटाउनुहोस्')}
      />
    </div>
  );
}
