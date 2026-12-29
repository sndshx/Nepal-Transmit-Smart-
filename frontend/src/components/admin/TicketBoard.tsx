import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Columns3, List, Search, User } from 'lucide-react';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import Select from '@/components/common/Select';
import DataTable, { type Column } from '@/components/common/Table';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { updateComplaintStatus } from '@/services/complaintService';
import { toast } from '@/store/notificationStore';
import type { Complaint, ComplaintStatus } from '@/types/complaint';
import { cn, timeAgo } from '@/utils/format';

interface TicketBoardProps {
  complaints: Complaint[];
  actor: string;
}

const COLUMNS: { status: ComplaintStatus; en: string; ne: string }[] = [
  { status: 'open', en: 'Open', ne: 'खुला' },
  { status: 'in_progress', en: 'In progress', ne: 'प्रक्रियामा' },
  { status: 'resolved', en: 'Resolved', ne: 'समाधान भयो' },
];

export default function TicketBoard({ complaints, actor }: TicketBoardProps) {
  const { tr } = useT();
  const navigate = useNavigate();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const passengerName = (userId: string) => cols.users.get(userId)?.name ?? tr('Passenger', 'यात्रु');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.subject.toLowerCase().includes(q) ||
        c.body.toLowerCase().includes(q) ||
        passengerName(c.userId).toLowerCase().includes(q)
      );
    });
  }, [complaints, search, category]);

  const moveForward = async (c: Complaint, e: React.MouseEvent) => {
    e.stopPropagation();
    const next: ComplaintStatus | null = c.status === 'open' ? 'in_progress' : c.status === 'in_progress' ? 'resolved' : null;
    if (!next) return;
    setBusyId(c.id);
    try {
      await updateComplaintStatus(c.id, next, next === 'in_progress' ? 'Moved to in progress' : 'Resolved from board', actor);
      toast.success(tr('Passenger notified', 'यात्रुलाई सूचित गरियो'), c.subject);
    } catch (err) {
      toast.error(tr('Update failed', 'अपडेट असफल भयो'), err instanceof Error ? err.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  const categoryLabel = (cat: Complaint['category']) =>
    ({
      fare: tr('Fare', 'भाडा'),
      safety: tr('Safety', 'सुरक्षा'),
      delay: tr('Delay', 'ढिलाइ'),
      behaviour: tr('Behaviour', 'व्यवहार'),
      other: tr('Other', 'अन्य'),
    })[cat];

  const statusLabel = (s: ComplaintStatus) =>
    ({
      open: tr('Open', 'खुला'),
      in_progress: tr('In progress', 'प्रक्रियामा'),
      resolved: tr('Resolved', 'समाधान भयो'),
    })[s];

  const columns: Column<Complaint>[] = [
    {
      key: 'subject',
      header: tr('Subject', 'विषय'),
      sortValue: (c) => c.subject,
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{c.subject}</p>
          <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{c.body}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: tr('Category', 'वर्ग'),
      sortValue: (c) => c.category,
      render: (c) => <Badge tone="secondary">{categoryLabel(c.category)}</Badge>,
    },
    {
      key: 'passenger',
      header: tr('Passenger', 'यात्रु'),
      sortValue: (c) => passengerName(c.userId),
      render: (c) => <span className="text-slate-700 dark:text-slate-200">{passengerName(c.userId)}</span>,
    },
    {
      key: 'status',
      header: tr('Status', 'स्थिति'),
      sortValue: (c) => c.status,
      render: (c) => <Badge tone={statusTone(c.status)} dot>{statusLabel(c.status)}</Badge>,
    },
    {
      key: 'createdAt',
      header: tr('Age', 'समय'),
      sortValue: (c) => c.createdAt,
      render: (c) => <span className="text-xs text-slate-500 dark:text-slate-400">{timeAgo(c.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: tr('Action', 'कार्य'),
      render: (c) =>
        c.status !== 'resolved' ? (
          <Button size="sm" variant="outline" loading={busyId === c.id} onClick={(e) => moveForward(c, e)}>
            {c.status === 'open' ? tr('Start review', 'समीक्षा सुरु') : tr('Resolve', 'समाधान')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <span className="text-xs font-semibold text-success">{tr('Closed', 'बन्द')}</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            aria-label={tr('Search complaints', 'गुनासो खोज्नुहोस्')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Search subject, passenger…', 'विषय वा यात्रु खोज्नुहोस्…')}
            className="input-base pl-9"
          />
        </div>
        <div className="w-44">
          <Select
            aria-label={tr('Filter by category', 'वर्ग अनुसार छान्नुहोस्')}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: 'all', label: tr('All categories', 'सबै वर्ग') },
              { value: 'fare', label: tr('Fare', 'भाडा') },
              { value: 'safety', label: tr('Safety', 'सुरक्षा') },
              { value: 'delay', label: tr('Delay', 'ढिलाइ') },
              { value: 'behaviour', label: tr('Behaviour', 'व्यवहार') },
              { value: 'other', label: tr('Other', 'अन्य') },
            ]}
          />
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-white/5" role="group" aria-label={tr('View mode', 'हेर्ने तरिका')}>
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
              view === 'kanban' ? 'bg-white text-primary shadow-soft dark:bg-navy-600 dark:text-white' : 'text-slate-500 dark:text-slate-400',
            )}
          >
            <Columns3 className="h-3.5 w-3.5" />
            {tr('Board', 'बोर्ड')}
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
              view === 'list' ? 'bg-white text-primary shadow-soft dark:bg-navy-600 dark:text-white' : 'text-slate-500 dark:text-slate-400',
            )}
          >
            <List className="h-3.5 w-3.5" />
            {tr('List', 'सूची')}
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(c) => c.id}
          onRowClick={(c) => navigate(`/admin/complaints/${c.id}`)}
          emptyTitle={tr('No complaints found', 'कुनै गुनासो भेटिएन')}
          emptyMessage={tr('Try adjusting your search or category filter.', 'खोज वा वर्ग फिल्टर परिवर्तन गर्नुहोस्।')}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const items = filtered.filter((c) => c.status === col.status);
            return (
              <div key={col.status} className="card flex flex-col bg-slate-50/70 p-3 dark:bg-navy-800/40">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(col.status)} dot>{tr(col.en, col.ne)}</Badge>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {items.length}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3">
                  {items.length === 0 ? (
                    <EmptyState
                      title={tr('Empty', 'खाली')}
                      message={tr('No tickets in this column.', 'यस स्तम्भमा कुनै टिकट छैन।')}
                    />
                  ) : (
                    items.map((c) => (
                      <div
                        key={c.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate(`/admin/complaints/${c.id}`)}
                        onKeyDown={(e) => e.key === 'Enter' && navigate(`/admin/complaints/${c.id}`)}
                        className="card cursor-pointer p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <Badge tone="secondary">{categoryLabel(c.category)}</Badge>
                          <span className="text-[11px] font-semibold text-slate-400">{timeAgo(c.createdAt)}</span>
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{c.subject}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{c.body}</p>
                        <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5 dark:border-white/10">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            {passengerName(c.userId)}
                          </span>
                          {c.status !== 'resolved' && (
                            <Button size="sm" variant="outline" loading={busyId === c.id} onClick={(e) => moveForward(c, e)}>
                              {c.status === 'open' ? tr('In progress', 'प्रक्रियामा') : tr('Resolve', 'समाधान')}
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
