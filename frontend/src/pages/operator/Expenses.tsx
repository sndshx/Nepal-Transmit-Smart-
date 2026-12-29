import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Download, Plus, Receipt, Trash2 } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { addExpense, deleteExpense, listExpenses, listVehicles } from '@/services/vehicleService';
import type { Expense } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { exportCsv } from '@/utils/csvExport';
import { fmtDate, npr } from '@/utils/format';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import DataTable, { type Column } from '@/components/common/Table';
import Badge from '@/components/common/Badge';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import { SkeletonTable } from '@/components/common/Skeleton';

const CATEGORIES = ['Fuel', 'Repair', 'Salary', 'Insurance', 'Permit', 'Other'];
const COLORS = ['#DC143C', '#003893', '#F4A300', '#16A34A', '#7C3AED', '#64748B'];

const schema = z.object({
  date: z.string().min(1, 'Select date'),
  category: z.string().min(1, 'Select category'),
  vehicle: z.string().min(1, 'Select vehicle or "-"'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  note: z.string().min(2, 'Enter a short note'),
});
type FormValues = z.infer<typeof schema>;

export default function Expenses() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const [catFilter, setCatFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [busy, setBusy] = useState(false);

  const q = useQuery(async () => {
    const [expenses, vehicles] = await Promise.all([listExpenses(), listVehicles({ operatorId: user.id })]);
    return { expenses, vehicles };
  }, [user.id]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openAdd = () => {
    reset({
      date: new Date().toISOString().slice(0, 10),
      category: 'Fuel',
      vehicle: q.data?.vehicles[0]?.plate ?? '-',
      amount: 3500,
      note: '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (vals: FormValues) => {
    try {
      await addExpense(vals);
      toast.success(tr('Expense recorded', 'खर्च सुरक्षित गरियो'));
      setModalOpen(false);
    } catch {
      toast.error(tr('Could not add expense', 'खर्च थप्न सकिएन'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteExpense(deleteTarget.id);
      toast.info(tr('Expense deleted', 'खर्च हटाइयो'));
      setDeleteTarget(null);
    } catch {
      toast.error(tr('Could not delete expense', 'खर्च हटाउन सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  const filteredExpenses = useMemo(() => {
    const list = q.data?.expenses ?? [];
    return catFilter ? list.filter((e) => e.category === catFilter) : list;
  }, [q.data?.expenses, catFilter]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of filteredExpenses) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    return [...map.entries()].map(([name, value], i) => ({ name, value, color: COLORS[i % COLORS.length] }));
  }, [filteredExpenses]);

  const totalAmount = useMemo(() => filteredExpenses.reduce((s, e) => s + e.amount, 0), [filteredExpenses]);

  const handleExport = () => {
    if (!filteredExpenses.length) return;
    exportCsv('operator-expenses', filteredExpenses.map((e) => ({ Date: e.date, Category: e.category, Vehicle: e.vehicle, AmountNPR: e.amount, Note: e.note })));
    toast.success(tr('CSV exported', 'CSV डाउनलोड भयो'));
  };

  const columns: Column<Expense>[] = [
    { key: 'date', header: tr('Date', 'मिति'), sortValue: (e) => e.date, render: (e) => fmtDate(e.date) },
    { key: 'category', header: tr('Category', 'वर्ग'), sortValue: (e) => e.category, render: (e) => <Badge tone="secondary">{e.category}</Badge> },
    { key: 'vehicle', header: tr('Vehicle', 'सवारी'), sortValue: (e) => e.vehicle },
    { key: 'note', header: tr('Note', 'विवरण') },
    {
      key: 'amount',
      header: tr('Amount', 'रकम'),
      sortValue: (e) => e.amount,
      render: (e) => <span className="font-extrabold text-slate-900 dark:text-white">{npr(e.amount, lang)}</span>,
    },
    {
      key: 'actions',
      header: '',
      render: (e) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(e)}
          aria-label={tr('Delete expense', 'खर्च हटाउनुहोस्')}
          className="rounded-lg p-1.5 text-danger hover:bg-danger/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Expenses', 'खर्च विवरण')}
        subtitle={tr('इन्धन, मर्मत, तलब र बीमा खर्च', 'Track fuel, repairs, payroll and insurance outlays')}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport} disabled={!filteredExpenses.length}>
              <Download className="h-4 w-4" /> {tr('Export CSV', 'CSV निर्यात')}
            </Button>
            <Button onClick={openAdd}>
              <Plus className="h-4 w-4" /> {tr('Add expense', 'खर्च थप्नुहोस्')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title={tr('Totals by category', 'वर्ग अनुसार कुल')} className="lg:col-span-1">
          <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
              <Receipt className="h-4 w-4 text-primary" /> {tr('Total', 'कुल')}
            </span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">{npr(totalAmount, lang)}</span>
          </div>
          {byCategory.length > 0 ? (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                      {byCategory.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => npr(v, lang)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {byCategory.map((c) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{npr(c.value, lang)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-xs text-slate-400">{tr('No expenses in this filter', 'कुनै खर्च छैन')}</p>
          )}
        </Card>

        <div className="lg:col-span-2">
          <QueryView q={q} skeleton={<SkeletonTable />}>
            {() => (
              <DataTable
                columns={columns}
                rows={filteredExpenses}
                rowKey={(e) => e.id}
                searchText={(e) => `${e.category} ${e.vehicle} ${e.note}`}
                emptyTitle={tr('No expenses recorded', 'कुनै खर्च दर्ता छैन')}
                toolbar={
                  <select
                    aria-label={tr('Filter by category', 'वर्ग अनुसार फिल्टर')}
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    className="input-base w-auto py-2 text-xs"
                  >
                    <option value="">{tr('All categories', 'सबै वर्ग')}</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                }
              />
            )}
          </QueryView>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={tr('Add expense', 'नयाँ खर्च थप्नुहोस्')}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input type="date" label={tr('Date', 'मिति')} error={errors.date?.message} {...register('date')} />
            <Select
              label={tr('Category', 'वर्ग')}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              error={errors.category?.message}
              {...register('category')}
            />
          </div>
          <Select
            label={tr('Vehicle', 'सवारी')}
            options={[
              { value: '-', label: tr('Fleet-wide / General (-)', 'सामान्य (-)') },
              ...(q.data?.vehicles ?? []).map((v) => ({ value: v.plate, label: v.plate })),
            ]}
            error={errors.vehicle?.message}
            {...register('vehicle')}
          />
          <Input type="number" min={1} label={tr('Amount (NPR)', 'रकम (रू)')} error={errors.amount?.message} {...register('amount')} />
          <Input label={tr('Note', 'विवरण')} placeholder={tr('e.g. Diesel 50L', 'जस्तै: डिजेल ५० लि.')} error={errors.note?.message} {...register('note')} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>{tr('Cancel', 'रद्द')}</Button>
            <Button type="submit" loading={isSubmitting}>{tr('Save expense', 'सुरक्षित गर्नुहोस्')}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={busy}
        danger
        title={tr('Delete expense?', 'खर्च हटाउने?')}
        message={tr('This will remove the selected expense record.', 'यो खर्च विवरण हटाइनेछ।')}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
