import { useMemo, useState } from 'react';
import { AlertCircle, ArrowDownLeft, CheckCircle2, Download } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import KpiCard from '@/components/admin/KpiCard';
import { useQuery } from '@/services/db';
import { listTransactions } from '@/services/walletService';
import { listUsers } from '@/services/adminService';
import { useT } from '@/i18n';
import { exportCsv } from '@/utils/csvExport';
import { cn, fmtDateTime, npr } from '@/utils/format';
import type { Transaction } from '@/types/wallet';

const METHOD_COLORS: Record<string, string> = {
  Wallet: '#DC143C',
  eSewa: '#16A34A',
  Khalti: '#7C3AED',
  Bank: '#003893',
  Rewards: '#F4A300',
};

export default function Payments() {
  const { tr, lang } = useT();
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const txQ = useQuery(() => listTransactions(), []);
  const usersQ = useQuery(() => listUsers(), []);
  const userMap = useMemo(() => new Map((usersQ.data ?? []).map((u) => [u.id, u])), [usersQ.data]);

  const filtered = useMemo(() => {
    return (txQ.data ?? []).filter((t) => {
      if (typeFilter && t.type !== typeFilter) return false;
      if (statusFilter && t.status !== statusFilter) return false;
      if (methodFilter && t.method.toLowerCase() !== methodFilter.toLowerCase()) return false;
      return true;
    });
  }, [txQ.data, typeFilter, statusFilter, methodFilter]);

  const totals = useMemo(() => {
    const all = txQ.data ?? [];
    const collected = all.filter((t) => t.status === 'success' && (t.type === 'payment' || t.type === 'topup')).reduce((s, t) => s + Math.abs(t.amount), 0);
    const refunds = all.filter((t) => t.status === 'success' && t.type === 'refund').reduce((s, t) => s + Math.abs(t.amount), 0);
    const failed = all.filter((t) => t.status === 'failed').reduce((s, t) => s + Math.abs(t.amount), 0);
    const failedCount = all.filter((t) => t.status === 'failed').length;
    return { collected, refunds, failed, failedCount };
  }, [txQ.data]);

  const mixData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of txQ.data ?? []) {
      counts.set(t.method, (counts.get(t.method) ?? 0) + Math.abs(t.amount));
    }
    return Array.from(counts.entries()).map(([name, value]) => ({
      name,
      value,
      color: METHOD_COLORS[name] ?? '#64748B',
    }));
  }, [txQ.data]);

  const handleExport = () => {
    exportCsv(
      'nts-payments.csv',
      filtered.map((t) => ({
        ID: t.id,
        User: userMap.get(t.userId)?.name ?? t.userId,
        Type: t.type,
        Method: t.method,
        Amount_NPR: t.amount,
        Status: t.status,
        Note: t.note,
        Date: t.date,
      })),
    );
  };

  const columns: Column<Transaction>[] = useMemo(() => [
    {
      key: 'id',
      header: tr('Transaction', 'कारोबार'),
      sortValue: (t) => t.date,
      render: (t) => (
        <div className={cn(t.status === 'failed' && 'border-l-2 border-danger pl-2')}>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">{t.id}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{fmtDateTime(t.date)}</p>
        </div>
      ),
    },
    {
      key: 'userId',
      header: tr('User', 'प्रयोगकर्ता'),
      render: (t) => <span className="font-semibold text-slate-800 dark:text-slate-100">{userMap.get(t.userId)?.name ?? t.userId}</span>,
    },
    {
      key: 'type',
      header: tr('Type', 'प्रकार'),
      render: (t) => <Badge tone={t.type === 'refund' ? 'warning' : t.type === 'topup' ? 'secondary' : 'neutral'}>{t.type}</Badge>,
    },
    { key: 'method', header: tr('Method', 'माध्यम') },
    {
      key: 'amount',
      header: tr('Amount', 'रकम'),
      sortValue: (t) => t.amount,
      render: (t) => (
        <span className={cn('font-bold', t.status === 'failed' ? 'text-danger' : t.amount >= 0 ? 'text-success' : 'text-slate-900 dark:text-white')}>
          {t.amount >= 0 ? '+' : '-'}{npr(Math.abs(t.amount), lang)}
        </span>
      ),
    },
    {
      key: 'status',
      header: tr('Status', 'स्थिति'),
      sortValue: (t) => t.status,
      render: (t) => <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>,
    },
    { key: 'note', header: tr('Note', 'कैफियत') },
  ], [tr, lang, userMap]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Payments & Transactions', 'भुक्तानी र कारोबार')}
        subtitle={tr('वित्तीय कारोबार अभिलेख · Revenue, refunds & gateway failure monitoring', 'वित्तीय कारोबार अभिलेख')}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" />{tr('Export CSV', 'CSV निर्यात')}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label={tr('Total Collected', 'कुल संकलित')} value={npr(totals.collected, lang)} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" hint={tr('successful payments & top-ups', 'सफल भुक्तानी र टपअप')} />
        <KpiCard label={tr('Total Refunds', 'कुल फिर्ता')} value={npr(totals.refunds, lang)} icon={<ArrowDownLeft className="h-5 w-5" />} tone="accent" hint={tr('credited back to wallets', 'वालेटमा फिर्ता')} />
        <KpiCard label={tr('Failed Payments', 'असफल भुक्तानी')} value={npr(totals.failed, lang)} icon={<AlertCircle className="h-5 w-5" />} tone="danger" hint={`${totals.failedCount} ${tr('declined attempts', 'अस्वीकृत प्रयास')}`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title={tr('Payment Method Mix', 'भुक्तानी माध्यम हिस्सा')}>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mixData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {mixData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {mixData.map((m) => (
              <div key={m.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />{m.name}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{npr(m.value, lang)}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-2">
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(t) => t.id}
            loading={txQ.loading}
            searchText={(t) => `${t.id} ${t.note} ${t.method} ${userMap.get(t.userId)?.name ?? ''}`}
            emptyTitle={tr('No transactions found', 'कुनै कारोबार भेटिएन')}
            toolbar={
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  aria-label={tr('Filter by type', 'प्रकार अनुसार')}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  placeholder={tr('All types', 'सबै प्रकार')}
                  options={[
                    { value: 'payment', label: tr('Payment', 'भुक्तानी') },
                    { value: 'topup', label: tr('Top-up', 'टपअप') },
                    { value: 'refund', label: tr('Refund', 'फिर्ता') },
                    { value: 'reward', label: tr('Reward', 'पुरस्कार') },
                  ]}
                />
                <Select
                  aria-label={tr('Filter by status', 'स्थिति अनुसार')}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  placeholder={tr('All statuses', 'सबै स्थिति')}
                  options={[
                    { value: 'success', label: tr('Success', 'सफल') },
                    { value: 'failed', label: tr('Failed', 'असफल') },
                    { value: 'pending', label: tr('Pending', 'बाँकी') },
                  ]}
                />
                <Select
                  aria-label={tr('Filter by method', 'माध्यम अनुसार')}
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  placeholder={tr('All methods', 'सबै माध्यम')}
                  options={[
                    { value: 'Wallet', label: 'Wallet' },
                    { value: 'eSewa', label: 'eSewa' },
                    { value: 'Khalti', label: 'Khalti' },
                    { value: 'Bank', label: 'Bank' },
                  ]}
                />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
