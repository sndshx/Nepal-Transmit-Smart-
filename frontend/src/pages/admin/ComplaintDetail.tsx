import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Info, MapPin, Phone, User } from 'lucide-react';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import { Textarea } from '@/components/common/Input';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { getComplaint, updateComplaintStatus } from '@/services/complaintService';
import { useQuery } from '@/services/db';
import { toast } from '@/store/notificationStore';
import type { ComplaintStatus } from '@/types/complaint';
import { cn, fmtDateTime } from '@/utils/format';

const STEPS: { status: ComplaintStatus; en: string; ne: string }[] = [
  { status: 'open', en: 'Open', ne: 'खुला' },
  { status: 'in_progress', en: 'In progress', ne: 'प्रक्रियामा' },
  { status: 'resolved', en: 'Resolved', ne: 'समाधान भयो' },
];

export default function ComplaintDetail() {
  const { id } = useParams<{ id: string }>();
  const { tr } = useT();
  const actor = useCurrentUser().name;
  const q = useQuery(() => getComplaint(id!), [id]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const transition = async (next: ComplaintStatus) => {
    if (!id) return;
    setSaving(true);
    try {
      await updateComplaintStatus(id, next, note.trim(), actor);
      setNote('');
      toast.success(
        tr('Passenger notified', 'यात्रुलाई सूचित गरियो'),
        tr('Status updated and logged in audit trail.', 'स्थिति अपडेट गरी अडिट लगमा रेकर्ड गरियो।'),
      );
    } catch (e) {
      toast.error(tr('Update failed', 'अपडेट असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline dark:text-blue-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to complaints', 'गुनासो सूचीमा फर्कनुहोस्')}
        </Link>
      </div>

      <QueryView q={q}>
        {(c) => {
          if (!c) {
            return (
              <Card>
                <EmptyState
                  title={tr('Complaint not found', 'गुनासो भेटिएन')}
                  message={tr('This ticket may have been removed.', 'यो टिकट हटाइएको हुन सक्छ।')}
                />
              </Card>
            );
          }
          const passenger = cols.users.get(c.userId);
          const curIdx = STEPS.findIndex((s) => s.status === c.status);
          const nextStep = STEPS[curIdx + 1];

          return (
            <div className="space-y-5">
              <PageHeader
                title={c.subject}
                subtitle={tr(`Ticket #${c.id} · Filed ${fmtDateTime(c.createdAt)}`, `टिकट #${c.id} · ${fmtDateTime(c.createdAt)}`)}
                actions={
                  <div className="flex items-center gap-2">
                    <Badge tone="secondary">{c.category}</Badge>
                    <Badge tone={statusTone(c.status)} dot>{c.status}</Badge>
                  </div>
                }
              />

              <div className="grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                  <Card title={tr('Complaint details', 'गुनासो विवरण')}>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">{c.body}</p>
                  </Card>

                  <Card title={tr('Workflow & resolution', 'कार्यप्रवाह र समाधान')}>
                    <div className="mb-5 flex items-center gap-2">
                      {STEPS.map((s, idx) => {
                        const done = idx <= curIdx;
                        return (
                          <div key={s.status} className="flex flex-1 items-center gap-2">
                            <div
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                                done ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400 dark:bg-white/10',
                              )}
                            >
                              {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                            </div>
                            <span className={cn('text-xs font-bold', done ? 'text-slate-900 dark:text-white' : 'text-slate-400')}>
                              {tr(s.en, s.ne)}
                            </span>
                            {idx < STEPS.length - 1 && <div className="h-0.5 flex-1 bg-slate-200 dark:bg-white/10" />}
                          </div>
                        );
                      })}
                    </div>

                    {nextStep ? (
                      <div className="space-y-3">
                        <Textarea
                          label={tr('Transition note (sent to passenger)', 'संक्रमण टिप्पणी (यात्रुलाई पठाइन्छ)')}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder={tr('Add investigation or resolution details…', 'अनुसन्धान वा समाधान विवरण थप्नुहोस्…')}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Info className="h-3.5 w-3.5 text-secondary dark:text-blue-300" />
                            {tr('Updating status notifies the passenger and logs an audit entry.', 'स्थिति अपडेट गर्दा यात्रुलाई सूचना जान्छ र अडिट लगमा दर्ता हुन्छ।')}
                          </p>
                          <Button loading={saving} onClick={() => transition(nextStep.status)}>
                            {nextStep.status === 'in_progress'
                              ? tr('Move to In progress', 'प्रक्रियामा सार्नुहोस्')
                              : tr('Mark as Resolved', 'समाधान भएको चिन्ह लगाउनुहोस्')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="rounded-xl bg-success/10 px-4 py-3 text-sm font-semibold text-green-700 dark:text-green-400">
                        {tr('This complaint has been resolved and the passenger was notified.', 'यो गुनासो समाधान भइसकेको छ र यात्रुलाई सूचित गरिएको छ।')}
                      </p>
                    )}
                  </Card>

                  <Card title={tr('Timeline', 'इतिहास')}>
                    <ol className="space-y-4 border-l-2 border-slate-200 pl-4 dark:border-white/10">
                      {c.history.map((h, i) => (
                        <li key={i} className="relative">
                          <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={statusTone(h.status)}>{h.status}</Badge>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                              <Clock className="h-3 w-3" /> {fmtDateTime(h.at)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{h.note}</p>
                        </li>
                      ))}
                    </ol>
                  </Card>
                </div>

                <div>
                  <Card title={tr('Passenger info', 'यात्रु विवरण')}>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2.5">
                        <User className="h-4 w-4 text-slate-400" />
                        <span className="font-bold text-slate-900 dark:text-white">{passenger?.name ?? tr('Unknown', 'अज्ञात')}</span>
                      </div>
                      {passenger?.phone && (
                        <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                          <Phone className="h-4 w-4 text-slate-400" />
                          <span>{passenger.phone}</span>
                        </div>
                      )}
                      {passenger?.city && (
                        <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          <span>{passenger.city}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
