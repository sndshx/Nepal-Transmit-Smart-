import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import PageHeader from '@/components/common/PageHeader';
import Select from '@/components/common/Select';
import DataTable, { type Column } from '@/components/common/Table';
import { useT } from '@/i18n';
import { listAudit } from '@/services/adminService';
import type { AuditLog } from '@/services/collections';
import { useQuery } from '@/services/db';
import { toast } from '@/store/notificationStore';
import { exportCsv } from '@/utils/csvExport';
import { fmtDateTime } from '@/utils/format';

export default function AuditLogs() {
  const { tr } = useT();
  const q = useQuery(() => listAudit(), []);
  const [actorFilter, setActorFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const actors = useMemo(() => {
    const set = new Set((q.data ?? []).map((a) => a.actor));
    return [...set];
  }, [q.data]);

  const filtered = useMemo(() => {
    return (q.data ?? []).filter((a) => {
      if (actorFilter !== 'all' && a.actor !== actorFilter) return false;
      const d = a.at.slice(0, 10);
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    });
  }, [q.data, actorFilter, fromDate, toDate]);

  const handleExport = () => {
    if (!filtered.length) {
      toast.warning(tr('No audit logs to export', 'निर्यात गर्न कुनै अडिट लग छैन'));
      return;
    }
    exportCsv(
      'audit-logs.csv',
      filtered.map((r) => ({ id: r.id, actor: r.actor, action: r.action, timestamp: r.at })),
    );
    toast.success(tr('Audit logs exported', 'अडिट लग CSV निर्यात भयो'));
  };

  const columns: Column<AuditLog>[] = [
    {
      key: 'actor',
      header: tr('Actor', 'कर्ता'),
      sortValue: (r) => r.actor,
      render: (r) => <Badge tone={r.actor === 'System' ? 'secondary' : 'primary'}>{r.actor}</Badge>,
    },
    {
      key: 'action',
      header: tr('Action', 'कार्य'),
      sortValue: (r) => r.action,
      render: (r) => <span className="font-medium text-slate-800 dark:text-slate-100">{r.action}</span>,
    },
    {
      key: 'at',
      header: tr('Timestamp', 'समय'),
      sortValue: (r) => r.at,
      render: (r) => <span className="text-xs text-slate-500 dark:text-slate-400">{fmtDateTime(r.at)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Audit Logs', 'अडिट लगहरू')}
        subtitle={tr('प्रणालीका सबै प्रशासनिक कार्यहरूको अभिलेख', 'प्रणालीका सबै प्रशासनिक कार्यहरूको अभिलेख')}
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            {tr('Export CSV', 'CSV निर्यात')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        loading={q.loading && !q.data}
        pageSize={10}
        searchText={(r) => `${r.actor} ${r.action}`}
        emptyTitle={tr('No audit entries', 'कुनै अडिट लग भेटिएन')}
        emptyMessage={tr('Adjust your actor or date filters.', 'कर्ता वा मिति फिल्टर परिवर्तन गर्नुहोस्।')}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-44">
              <Select
                aria-label={tr('Filter by actor', 'कर्ता छान्नुहोस्')}
                value={actorFilter}
                onChange={(e) => setActorFilter(e.target.value)}
                options={[
                  { value: 'all', label: tr('All actors', 'सबै कर्ता') },
                  ...actors.map((a) => ({ value: a, label: a })),
                ]}
              />
            </div>
            <input
              type="date"
              aria-label={tr('From date', 'सुरु मिति')}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-base w-36"
            />
            <input
              type="date"
              aria-label={tr('To date', 'अन्तिम मिति')}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-base w-36"
            />
          </div>
        }
      />
    </div>
  );
}
