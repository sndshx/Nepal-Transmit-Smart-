import { useState } from 'react';
import { Bell, BellOff, FileCheck, Upload } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import Modal from '@/components/common/Modal';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { kvs } from '@/services/collections';
import * as vehicleService from '@/services/vehicleService';
import { toast } from '@/store/notificationStore';

export default function Documents() {
  const user = useCurrentUser();
  const { tr } = useT();
  const [uploadDoc, setUploadDoc] = useState<vehicleService.DriverDoc | null>(null);
  const [fileName, setFileName] = useState('');

  const q = useQuery(() => vehicleService.driverDocs(user.id), [user.id]);

  const prefs = kvs.prefs.get()[user.id] ?? {};
  const renewedDocs = (prefs.renewedDocs as Record<string, string> | undefined) ?? {};
  const reminders = (prefs.docReminders as Record<string, boolean> | undefined) ?? {};

  const updatePref = (patch: Record<string, unknown>) => {
    const all = kvs.prefs.get();
    kvs.prefs.set({ ...all, [user.id]: { ...(all[user.id] ?? {}), ...patch } });
  };

  const toggleReminder = (docId: string) => {
    const next = !reminders[docId];
    updatePref({ docReminders: { ...reminders, [docId]: next } });
    toast.info(next ? tr('Reminder enabled', 'रिमाइन्डर चालु गरियो') : tr('Reminder turned off', 'रिमाइन्डर बन्द गरियो'));
  };

  const handleUpload = () => {
    if (!uploadDoc) return;
    if (!fileName) {
      toast.error(tr('Please choose a file first', 'कृपया पहिले फाइल छान्नुहोस्'));
      return;
    }
    updatePref({ renewedDocs: { ...renewedDocs, [uploadDoc.id]: new Date().toISOString().slice(0, 10) } });
    toast.success(tr('Renewal uploaded', 'नवीकरण अपलोड भयो'), uploadDoc.name);
    setUploadDoc(null);
    setFileName('');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Documents', 'कागजातहरू')}
        subtitle={tr('लाइसेन्स, ब्लुबुक र रुट पर्मिट स्थिति', 'लाइसेन्स, ब्लुबुक र रुट पर्मिट स्थिति')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={4} />}>
        {(docs) => (
          <div className="space-y-3">
            {docs.map((doc) => {
              const renewedAt = renewedDocs[doc.id];
              const expired = !renewedAt && doc.daysLeft < 0;
              const soon = !renewedAt && doc.daysLeft >= 0 && doc.daysLeft < 30;
              const tone = expired ? 'danger' : soon ? 'warning' : 'success';
              const statusText = renewedAt
                ? tr('Renewed', 'नवीकरण भएको')
                : expired
                  ? tr(`Expired ${Math.abs(doc.daysLeft)}d ago`, `${Math.abs(doc.daysLeft)} दिन अघि म्याद सकियो`)
                  : soon
                    ? tr(`${doc.daysLeft}d left`, `${doc.daysLeft} दिन बाँकी`)
                    : tr(`Valid (${doc.daysLeft}d)`, `मान्य (${doc.daysLeft} दिन)`);

              const remindOn = !!reminders[doc.id];

              return (
                <Card key={doc.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <FileCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">{doc.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {doc.number} · {tr('Exp:', 'म्याद:')} {doc.expiry}
                        </p>
                      </div>
                    </div>
                    <Badge tone={tone} dot>{statusText}</Badge>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => toggleReminder(doc.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      {remindOn ? <Bell className="h-3.5 w-3.5 text-primary" /> : <BellOff className="h-3.5 w-3.5 text-slate-400" />}
                      {remindOn ? tr('Reminder on', 'रिमाइन्डर चालु') : tr('Remind me', 'सम्झाउनुहोस्')}
                    </button>

                    <Button
                      size="sm"
                      variant={expired || soon ? 'primary' : 'outline'}
                      onClick={() => { setUploadDoc(doc); setFileName(''); }}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {tr('Upload renewal', 'नवीकरण अपलोड')}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </QueryView>

      <Modal
        open={!!uploadDoc}
        onClose={() => setUploadDoc(null)}
        title={tr('Upload document renewal', 'कागजात नवीकरण अपलोड')}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setUploadDoc(null)}>{tr('Cancel', 'रद्द')}</Button>
            <Button variant="primary" onClick={handleUpload}>{tr('Submit renewal', 'अपलोड गर्नुहोस्')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm font-bold text-slate-900 dark:text-white">{uploadDoc?.name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tr('Select a clear photo or PDF of your renewed document.', 'नवीकरण गरिएको कागजातको स्पष्ट फोटो वा PDF छान्नुहोस्।')}
          </p>
          <label className="block">
            <span className="sr-only">{tr('Choose file', 'फाइल छान्नुहोस्')}</span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
              className="input-base text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-primary"
            />
          </label>
          {fileName && (
            <p className="text-xs font-semibold text-success">{tr('Selected:', 'छानिएको:')} {fileName}</p>
          )}
        </div>
      </Modal>
    </div>
  );
}
