import { useState } from 'react';
import { Download, Eye, FileSpreadsheet } from 'lucide-react';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Modal from '@/components/common/Modal';
import PageHeader from '@/components/common/PageHeader';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { exportCsv } from '@/utils/csvExport';

type ReportKey = 'bookings' | 'revenue' | 'users' | 'complaints' | 'vehicles' | 'payments' | 'audit';

interface ReportDef {
  key: ReportKey;
  en: string;
  ne: string;
  descEn: string;
  descNe: string;
  rows: (from: string, to: string) => Record<string, unknown>[];
}

const inRange = (iso: string | undefined, from: string, to: string) => {
  if (!iso) return true;
  const d = iso.slice(0, 10);
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
};

const REPORTS: ReportDef[] = [
  {
    key: 'bookings',
    en: 'Bookings',
    ne: 'बुकिङ प्रतिवेदन',
    descEn: 'All ticket bookings, seat counts, payment methods and statuses.',
    descNe: 'सबै टिकट बुकिङ, सिट संख्या, भुक्तानी माध्यम र स्थिति।',
    rows: (f, t) =>
      cols.bookings
        .all()
        .filter((b) => inRange(b.createdAt, f, t))
        .map((b) => ({ id: b.id, user: cols.users.get(b.userId)?.name ?? b.userId, seats: b.seats.join('|'), total: b.total, method: b.method, status: b.status, createdAt: b.createdAt })),
  },
  {
    key: 'revenue',
    en: 'Revenue',
    ne: 'राजस्व प्रतिवेदन',
    descEn: 'Completed and confirmed fare collections by payment channel.',
    descNe: 'भुक्तानी माध्यम अनुसार संकलित भाडा राजस्व।',
    rows: (f, t) =>
      cols.bookings
        .all()
        .filter((b) => b.status !== 'cancelled' && inRange(b.createdAt, f, t))
        .map((b) => ({ bookingId: b.id, method: b.method, fare: b.fare, discount: b.discount, total: b.total, date: b.createdAt.slice(0, 10) })),
  },
  {
    key: 'users',
    en: 'Users',
    ne: 'प्रयोगकर्ता प्रतिवेदन',
    descEn: 'Passengers, drivers, operators and admin accounts.',
    descNe: 'यात्रु, चालक, सञ्चालक र प्रशासक खाताहरू।',
    rows: (f, t) =>
      cols.users
        .all()
        .filter((u) => inRange(u.createdAt, f, t))
        .map((u) => ({ id: u.id, name: u.name, role: u.role, status: u.status, phone: u.phone, city: u.city, createdAt: u.createdAt })),
  },
  {
    key: 'complaints',
    en: 'Complaints',
    ne: 'गुनासो प्रतिवेदन',
    descEn: 'Passenger support tickets with category and resolution status.',
    descNe: 'वर्ग र समाधान स्थिति सहित यात्रु गुनासोहरू।',
    rows: (f, t) =>
      cols.complaints
        .all()
        .filter((c) => inRange(c.createdAt, f, t))
        .map((c) => ({ id: c.id, subject: c.subject, category: c.category, status: c.status, passenger: cols.users.get(c.userId)?.name ?? c.userId, createdAt: c.createdAt })),
  },
  {
    key: 'vehicles',
    en: 'Vehicles',
    ne: 'सवारी प्रतिवेदन',
    descEn: 'Fleet inventory, capacity, route assignment and service dates.',
    descNe: 'सवारी सूची, क्षमता, रुट र मर्मत मिति।',
    rows: () =>
      cols.vehicles.all().map((v) => ({ id: v.id, plate: v.plate, type: v.type, capacity: v.capacity, status: v.status, nextService: v.nextService, insuranceExpiry: v.insuranceExpiry })),
  },
  {
    key: 'payments',
    en: 'Payments',
    ne: 'भुक्तानी प्रतिवेदन',
    descEn: 'Wallet top-ups, ticket debits and transaction ledger.',
    descNe: 'वालेट रिचार्ज, टिकट भुक्तानी र कारोबार विवरण।',
    rows: (f, t) =>
      cols.transactions
        .all()
        .filter((tx) => inRange(tx.date, f, t))
        .map((tx) => ({ id: tx.id, userId: tx.userId, type: tx.type, method: tx.method, amount: tx.amount, status: tx.status, note: tx.note, date: tx.date })),
  },
  {
    key: 'audit',
    en: 'Audit logs',
    ne: 'अडिट लग प्रतिवेदन',
    descEn: 'Administrative actions and system security events.',
    descNe: 'प्रशासनिक कार्य र प्रणाली सुरक्षा अभिलेख।',
    rows: (f, t) =>
      cols.audit
        .all()
        .filter((a) => inRange(a.at, f, t))
        .map((a) => ({ id: a.id, actor: a.actor, action: a.action, at: a.at })),
  },
];

export default function Reports() {
  const { tr } = useT();
  const [dates, setDates] = useState<Record<string, { from: string; to: string }>>({});
  const [preview, setPreview] = useState<{ title: string; rows: Record<string, unknown>[] } | null>(null);

  const getRange = (key: string) => dates[key] ?? { from: '', to: '' };
  const setRange = (key: string, field: 'from' | 'to', val: string) =>
    setDates((d) => ({ ...d, [key]: { ...getRange(key), [field]: val } }));

  const handleDownload = (r: ReportDef) => {
    const { from, to } = getRange(r.key);
    const rows = r.rows(from, to);
    if (!rows.length) {
      toast.warning(tr('No rows in selected range', 'छानिएको मितिमा कुनै तथ्यांक छैन'));
      return;
    }
    exportCsv(`nts-${r.key}-report.csv`, rows);
    toast.success(tr('Report downloaded', 'प्रतिवेदन डाउनलोड भयो'), `${tr(r.en, r.ne)} (${rows.length})`);
  };

  const handlePreview = (r: ReportDef) => {
    const { from, to } = getRange(r.key);
    const rows = r.rows(from, to).slice(0, 10);
    setPreview({ title: tr(r.en, r.ne), rows });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Reports & Exports', 'प्रतिवेदन र निर्यात')}
        subtitle={tr('प्रणालीका सबै डेटा CSV ढाँचामा पूर्वावलोकन र डाउनलोड गर्नुहोस्', 'प्रणालीका सबै डेटा CSV ढाँचामा पूर्वावलोकन र डाउनलोड गर्नुहोस्')}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {REPORTS.map((r) => {
          const range = getRange(r.key);
          return (
            <Card key={r.key} title={tr(r.en, r.ne)} action={<FileSpreadsheet className="h-5 w-5 text-primary" />}>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{tr(r.descEn, r.descNe)}</p>
              <div className="mb-4 grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">{tr('From', 'देखि')}</label>
                  <input
                    type="date"
                    value={range.from}
                    onChange={(e) => setRange(r.key, 'from', e.target.value)}
                    className="input-base text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">{tr('To', 'सम्म')}</label>
                  <input
                    type="date"
                    value={range.to}
                    onChange={(e) => setRange(r.key, 'to', e.target.value)}
                    className="input-base text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" full onClick={() => handlePreview(r)}>
                  <Eye className="h-3.5 w-3.5" />
                  {tr('Preview', 'पूर्वावलोकन')}
                </Button>
                <Button size="sm" full onClick={() => handleDownload(r)}>
                  <Download className="h-3.5 w-3.5" />
                  {tr('Download CSV', 'CSV डाउनलोड')}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview ? `${preview.title} — ${tr('Preview (first 10 rows)', 'पूर्वावलोकन (पहिलो १० पंक्ति)')}` : ''}
        size="lg"
      >
        {preview && preview.rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{tr('No rows match this date range.', 'यो मिति दायरामा कुनै डेटा छैन।')}</p>
        ) : preview ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  {Object.keys(preview.rows[0]).map((k) => (
                    <th key={k} className="whitespace-nowrap px-3 py-2">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10">
                {preview.rows.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((v, j) => (
                      <td key={j} className="whitespace-nowrap px-3 py-2 text-slate-700 dark:text-slate-200">{String(v ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
