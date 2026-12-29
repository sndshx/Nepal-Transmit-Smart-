import { useMemo, useState } from 'react';
import { Download, Eye, QrCode, XCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import { useQuery } from '@/services/db';
import { cancelBooking, listBookings, type BookingDetail } from '@/services/bookingService';
import { listUsers, logAudit } from '@/services/adminService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { exportCsv } from '@/utils/csvExport';
import { fmtDateTime, npr } from '@/utils/format';

export default function Bookings() {
  const { tr, lang } = useT();
  const actor = useCurrentUser();
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<BookingDetail | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingDetail | null>(null);
  const [busy, setBusy] = useState(false);

  const bookingsQ = useQuery(() => listBookings(), []);
  const usersQ = useQuery(() => listUsers(), []);
  const userMap = useMemo(() => new Map((usersQ.data ?? []).map((u) => [u.id, u])), [usersQ.data]);

  const filtered = useMemo(() => {
    return (bookingsQ.data ?? []).filter((d) => {
      if (statusFilter && d.booking.status !== statusFilter) return false;
      if (methodFilter && d.booking.method !== methodFilter) return false;
      if (dateFilter && !d.booking.createdAt.startsWith(dateFilter)) return false;
      return true;
    });
  }, [bookingsQ.data, statusFilter, methodFilter, dateFilter]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await cancelBooking(cancelTarget.booking.id);
      logAudit(actor.name, `Cancelled booking ${cancelTarget.booking.id} with refund`);
      toast.success(tr('Booking cancelled & refunded', 'बुकिङ रद्द गरी रकम फिर्ता गरियो'), cancelTarget.booking.id);
      setCancelTarget(null);
      setSelected(null);
      bookingsQ.reload();
    } catch (err) {
      toast.error(tr('Cancellation failed', 'रद्द गर्न असफल'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    exportCsv(
      'nts-bookings.csv',
      filtered.map((d) => ({
        ID: d.booking.id,
        Passenger: userMap.get(d.booking.userId)?.name ?? d.booking.userId,
        Route: d.route?.name ?? d.booking.tripId,
        Seats: d.booking.seats.join(' '),
        Total_NPR: d.booking.total,
        Method: d.booking.method,
        Status: d.booking.status,
        Date: d.booking.createdAt,
      })),
    );
  };

  const columns: Column<BookingDetail>[] = useMemo(() => [
    {
      key: 'id',
      header: tr('Booking', 'बुकिङ'),
      sortValue: (d) => d.booking.createdAt,
      render: (d) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">{d.booking.id}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{fmtDateTime(d.booking.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'passenger',
      header: tr('Passenger', 'यात्रु'),
      render: (d) => <span className="font-semibold text-slate-800 dark:text-slate-100">{userMap.get(d.booking.userId)?.name ?? d.booking.userId}</span>,
    },
    {
      key: 'route',
      header: tr('Route', 'रुट'),
      render: (d) => <span className="text-xs font-semibold">{d.route?.name ?? d.booking.tripId}</span>,
    },
    {
      key: 'seats',
      header: tr('Seats', 'सिट'),
      render: (d) => <span className="text-xs font-bold">{d.booking.seats.join(', ')}</span>,
    },
    {
      key: 'total',
      header: tr('Fare', 'भाडा'),
      sortValue: (d) => d.booking.total,
      render: (d) => <span className="font-bold text-slate-900 dark:text-white">{npr(d.booking.total, lang)}</span>,
    },
    {
      key: 'method',
      header: tr('Method', 'माध्यम'),
      render: (d) => <Badge tone="secondary">{d.booking.method}</Badge>,
    },
    {
      key: 'status',
      header: tr('Status', 'स्थिति'),
      sortValue: (d) => d.booking.status,
      render: (d) => <Badge tone={statusTone(d.booking.status)} dot>{d.booking.status}</Badge>,
    },
    {
      key: 'actions',
      header: tr('Actions', 'कार्य'),
      render: (d) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" aria-label={tr('View booking detail', 'विवरण हेर्नुहोस्')} onClick={() => setSelected(d)}>
            <Eye className="h-4 w-4 text-primary" />
          </Button>
          {d.booking.status !== 'cancelled' && (
            <Button variant="ghost" size="sm" aria-label={tr('Cancel booking', 'बुकिङ रद्द गर्नुहोस्')} onClick={() => setCancelTarget(d)}>
              <XCircle className="h-4 w-4 text-danger" />
            </Button>
          )}
        </div>
      ),
    },
  ], [tr, lang, userMap]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('All Bookings', 'सबै बुकिङहरू')}
        subtitle={tr('यात्रु टिकट र बुकिङ व्यवस्थापन · Inspect tickets, QR codes & process refunds', 'यात्रु टिकट र बुकिङ व्यवस्थापन')}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" />{tr('Export CSV', 'CSV निर्यात')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(d) => d.booking.id}
        loading={bookingsQ.loading}
        searchText={(d) => `${d.booking.id} ${userMap.get(d.booking.userId)?.name ?? ''} ${d.route?.name ?? ''} ${d.ticket?.code ?? ''}`}
        emptyTitle={tr('No bookings found', 'कुनै बुकिङ भेटिएन')}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label={tr('Filter by status', 'स्थिति अनुसार')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder={tr('All statuses', 'सबै स्थिति')}
              options={[
                { value: 'confirmed', label: tr('Confirmed', 'पुष्टि भएको') },
                { value: 'completed', label: tr('Completed', 'सम्पन्न') },
                { value: 'flagged', label: tr('Flagged', 'शंकास्पद') },
                { value: 'cancelled', label: tr('Cancelled', 'रद्द') },
              ]}
            />
            <Select
              aria-label={tr('Filter by method', 'भुक्तानी माध्यम')}
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              placeholder={tr('All methods', 'सबै माध्यम')}
              options={[
                { value: 'wallet', label: 'Wallet' },
                { value: 'esewa', label: 'eSewa' },
                { value: 'khalti', label: 'Khalti' },
              ]}
            />
            <input
              type="date"
              aria-label={tr('Filter by date', 'मिति अनुसार')}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-base w-auto"
            />
          </div>
        }
      />

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${tr('Booking Detail', 'बुकिङ विवरण')} · ${selected.booking.id}` : ''}
        size="md"
        footer={
          <>
            {selected && selected.booking.status !== 'cancelled' && (
              <Button variant="danger" onClick={() => setCancelTarget(selected)}>
                <XCircle className="h-4 w-4" />{tr('Cancel & Refund', 'रद्द र फिर्ता')}
              </Button>
            )}
            <Button variant="outline" onClick={() => setSelected(null)}>{tr('Close', 'बन्द गर्नुहोस्')}</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
              <div className="rounded-xl bg-white p-3 shadow-sm">
                <QRCodeSVG value={selected.ticket?.code ?? selected.booking.id} size={132} />
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                <QrCode className="h-3.5 w-3.5 text-primary" />{selected.ticket?.code ?? selected.booking.ticketId}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-slate-500">{tr('Passenger', 'यात्रु')}</dt><dd className="font-bold text-slate-900 dark:text-white">{userMap.get(selected.booking.userId)?.name ?? selected.booking.userId}</dd></div>
              <div><dt className="text-xs text-slate-500">{tr('Route', 'रुट')}</dt><dd className="font-bold text-slate-900 dark:text-white">{selected.route?.name ?? selected.booking.tripId}</dd></div>
              <div><dt className="text-xs text-slate-500">{tr('Seats', 'सिट')}</dt><dd className="font-bold text-slate-900 dark:text-white">{selected.booking.seats.join(', ')}</dd></div>
              <div><dt className="text-xs text-slate-500">{tr('Payment', 'भुक्तानी')}</dt><dd className="font-bold text-slate-900 dark:text-white">{npr(selected.booking.total, lang)} ({selected.booking.method})</dd></div>
              <div><dt className="text-xs text-slate-500">{tr('Status', 'स्थिति')}</dt><dd><Badge tone={statusTone(selected.booking.status)}>{selected.booking.status}</Badge></dd></div>
              <div><dt className="text-xs text-slate-500">{tr('Booked At', 'बुकिङ समय')}</dt><dd className="text-xs font-semibold text-slate-700 dark:text-slate-300">{fmtDateTime(selected.booking.createdAt)}</dd></div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        danger
        loading={busy}
        title={tr('Cancel Booking & Refund', 'बुकिङ रद्द र रकम फिर्ता')}
        message={tr(
          `Cancel booking ${cancelTarget?.booking.id} and refund रू ${cancelTarget?.booking.total ?? 0} to the passenger's wallet?`,
          `बुकिङ ${cancelTarget?.booking.id} रद्द गरी यात्रुको वालेटमा रकम फिर्ता गर्ने?`,
        )}
        confirmLabel={tr('Confirm Refund', 'फिर्ता पुष्टि गर्नुहोस्')}
      />
    </div>
  );
}
