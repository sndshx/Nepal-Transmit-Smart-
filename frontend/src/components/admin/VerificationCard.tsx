import { useState } from 'react';
import { Check, FileText, MapPin, Phone, ShieldCheck, X, Eye, Calendar } from 'lucide-react';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import { useT } from '@/i18n';
import { fmtDate, initials } from '@/utils/format';
import type { User } from '@/types/user';

export interface VerificationUser extends User {
  kind: string;
}

interface Props {
  user: VerificationUser;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  busy?: boolean;
  readOnly?: boolean;
}

interface DocPreview {
  id: string;
  label: string;
  code: string;
  tone: string;
}

export default function VerificationCard({ user, onApprove, onReject, busy, readOnly }: Props) {
  const { tr } = useT();
  const [preview, setPreview] = useState<DocPreview | null>(null);

  const docs: DocPreview[] =
    user.role === 'driver'
      ? [
          { id: 'lic', label: tr('Driving License', 'सवारी चालक अनुमतिपत्र'), code: user.licenseNo ?? 'BA-03-000000', tone: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30' },
          { id: 'cit', label: tr('Citizenship / NID', 'नागरिकता / राष्ट्रिय परिचयपत्र'), code: `NID-${user.id.toUpperCase()}`, tone: 'from-amber-500/20 to-orange-500/20 border-amber-500/30' },
          { id: 'pol', label: tr('Police Clearance', 'प्रहरी चारित्रिक प्रमाणपत्र'), code: 'PC-2083-KTM', tone: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30' },
        ]
      : [
          { id: 'pan', label: tr('PAN / VAT Certificate', 'PAN / VAT प्रमाणपत्र'), code: `PAN-60${user.id.slice(-4).toUpperCase()}`, tone: 'from-rose-500/20 to-red-500/20 border-rose-500/30' },
          { id: 'reg', label: tr('Company Registration', 'कम्पनी दर्ता प्रमाणपत्र'), code: user.company ?? 'OCR-NP-2083', tone: 'from-blue-500/20 to-sky-500/20 border-blue-500/30' },
          { id: 'rt', label: tr('Route Permit Letter', 'रुट इजाजत पत्र'), code: 'DOTM-RP-991', tone: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30' },
        ];

  return (
    <>
      <Card className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-sm font-extrabold text-primary">
                {initials(user.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">{user.name}</h3>
                  <Badge tone={user.role === 'driver' ? 'secondary' : 'accent'}>
                    {user.role === 'driver' ? tr('Driver', 'चालक') : tr('Operator', 'सञ्चालक')}
                  </Badge>
                </div>
                {user.company && <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{user.company}</p>}
              </div>
            </div>
            <Badge tone={statusTone(user.status)} dot>
              {user.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{user.city}</span>
            <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{user.phone}</span>
            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{tr('Submitted', 'पेश गरिएको')}: {fmtDate(user.createdAt)}</span>
          </div>

          <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300">
            <span className="font-bold">{tr('Requirement', 'आवश्यकता')}:</span> {user.kind}
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {tr('Submitted Documents', 'पेश गरिएका कागजातहरू')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {docs.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setPreview(d)}
                  className={`group relative flex flex-col items-start justify-between rounded-xl border bg-gradient-to-br p-2.5 text-left transition hover:scale-[1.02] ${d.tone}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <FileText className="h-4 w-4 text-slate-700 dark:text-slate-200" />
                    <Eye className="h-3.5 w-3.5 text-slate-500 opacity-0 transition group-hover:opacity-100 dark:text-slate-300" />
                  </div>
                  <div className="mt-2 w-full">
                    <p className="truncate text-[11px] font-bold text-slate-800 dark:text-white">{d.label}</p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-300">{d.code}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {!readOnly && user.status === 'pending' && (
          <div className="flex items-center gap-2 border-t border-black/5 pt-3 dark:border-white/10">
            <Button variant="success" size="sm" full loading={busy} onClick={() => onApprove?.(user.id)}>
              <Check className="h-4 w-4" />{tr('Approve', 'स्वीकृत गर्नुहोस्')}
            </Button>
            <Button variant="outline" size="sm" full disabled={busy} onClick={() => onReject?.(user.id)}>
              <X className="h-4 w-4 text-danger" />{tr('Reject', 'अस्वीकार गर्नुहोस्')}
            </Button>
          </div>
        )}
      </Card>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.label ?? ''}
        size="md"
        footer={<Button variant="outline" onClick={() => setPreview(null)}>{tr('Close', 'बन्द गर्नुहोस्')}</Button>}
      >
        {preview && (
          <div className="space-y-4">
            <div className={`flex aspect-[16/10] flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-gradient-to-br p-6 text-center ${preview.tone}`}>
              <ShieldCheck className="mb-2 h-10 w-10 text-slate-700 dark:text-slate-200" />
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{preview.label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-600 dark:text-slate-300">{preview.code}</p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {tr('Issued to', 'जारी गरिएको')}: <strong className="text-slate-800 dark:text-white">{user.name}</strong> · {user.city}
              </p>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr('Mock document preview for verification review. Confirm details match the applicant profile before approving.', 'प्रमाणीकरण समीक्षाको लागि नमुना कागजात पूर्वावलोकन। स्वीकृत गर्नु अघि विवरण मिल्दो छ भनी सुनिश्चित गर्नुहोस्।')}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
