import { useState } from 'react';
import { Ban, BrainCircuit, CheckCircle2, Phone, ShieldAlert, User } from 'lucide-react';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import { ConfirmModal } from '@/components/common/Modal';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { listFlaggedBookings, resolveFraud } from '@/services/adminService';
import { fraudFlags } from '@/services/aiService';
import { cols, kvs } from '@/services/collections';
import { useQuery } from '@/services/db';
import { toast } from '@/store/notificationStore';
import { cn, fmtDateTime, npr } from '@/utils/format';

const DEFAULT_RULES = [
  { id: 'R1', name: 'Rapid multi-seat hoarding', nameNe: 'छिटो धेरै सिट होल्डिङ', desc: 'Flags >4 bookings from same account within 10 min.' },
  { id: 'R4', name: 'Wallet velocity anomaly', nameNe: 'वालेट कारोबार असमानता', desc: 'Detects sudden high-value top-up + immediate cancellation.' },
  { id: 'R7', name: 'Repeated payment failure', nameNe: 'बारम्बार भुक्तानी असफलता', desc: '3+ failed eSewa/Khalti attempts before booking.' },
  { id: 'R9', name: 'Geo-velocity mismatch', nameNe: 'स्थान गति असंगति', desc: 'Simultaneous bookings across distant cities.' },
];

export default function Fraud() {
  const { tr, lang } = useT();
  const actor = useCurrentUser().name;
  const q = useQuery(() => Promise.all([listFlaggedBookings(), fraudFlags()]), []);
  const [confirm, setConfirm] = useState<{ bookingId: string; userName: string; action: 'block' | 'dismiss' } | null>(null);
  const [busy, setBusy] = useState(false);

  const savedRules = (kvs.prefs.get().fraudRules as Record<string, boolean> | undefined) ?? {
    R1: true,
    R4: true,
    R7: true,
    R9: true,
  };
  const [rules, setRules] = useState<Record<string, boolean>>(savedRules);

  const toggleRule = (id: string) => {
    const next = { ...rules, [id]: !rules[id] };
    setRules(next);
    kvs.prefs.set({ ...kvs.prefs.get(), fraudRules: next });
    toast.info(
      next[id] ? tr(`Rule ${id} enabled`, `नियम ${id} सक्रिय`) : tr(`Rule ${id} paused`, `नियम ${id} निष्क्रिय`),
    );
  };

  const handleResolve = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await resolveFraud(confirm.bookingId, confirm.action, actor);
      toast.success(
        confirm.action === 'block'
          ? tr('User blocked and booking cancelled', 'प्रयोगकर्ता ब्लक र बुकिङ रद्द गरियो')
          : tr('Fraud flag dismissed', 'धोकाधडी झण्डा हटाइयो'),
      );
      setConfirm(null);
    } catch (e) {
      toast.error(tr('Action failed', 'कार्य असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Fraud & Anomaly Detection', 'धोकाधडी र असमानता पहिचान')}
        subtitle={tr('AI द्वारा शंकास्पद बुकिङ र खाता निगरानी', 'AI द्वारा शंकास्पद बुकिङ र खाता निगरानी')}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
            {([bookings, flags]) =>
              bookings.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={<ShieldAlert className="h-7 w-7" />}
                    title={tr('No flagged bookings', 'कुनै शंकास्पद बुकिङ छैन')}
                    message={tr('All recent transactions passed AI anomaly checks.', 'हालका सबै कारोबारहरू AI जाँचमा सुरक्षित छन्।')}
                  />
                </Card>
              ) : (
                bookings.map((b) => {
                  const user = cols.users.get(b.userId);
                  const flag = flags.find((f) => f.bookingId === b.id);
                  const score = b.fraudScore ?? 72;
                  const severity = flag?.severity ?? (score > 85 ? 'high' : 'medium');
                  return (
                    <Card key={b.id}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-slate-900 dark:text-white">#{b.id}</span>
                            <Badge tone={statusTone(severity)} dot>
                              {severity.toUpperCase()} {tr('RISK', 'जोखिम')}
                            </Badge>
                            <Badge tone="secondary">{b.method}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{fmtDateTime(b.createdAt)}</p>
                        </div>
                        <p className="text-lg font-extrabold text-primary">{npr(b.total, lang)}</p>
                      </div>

                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-600 dark:text-slate-300">{tr('AI Fraud Score', 'AI धोकाधडी स्कोर')}</span>
                          <span className={score >= 85 ? 'text-danger' : 'text-amber-600 dark:text-amber-400'}>{score}/100</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                          <div
                            className={cn('h-full rounded-full transition-all', score >= 85 ? 'bg-danger' : 'bg-warning')}
                            style={{ width: `${Math.min(100, score)}%` }}
                          />
                        </div>
                      </div>

                      <p className="mt-3 rounded-xl bg-danger/5 px-3 py-2 text-sm font-medium text-slate-800 dark:bg-danger/10 dark:text-slate-200">
                        {b.fraudReason ?? flag?.detail ?? tr('Pattern anomaly detected', 'असामान्य ढाँचा भेटियो')}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-3 dark:border-white/10">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1 font-bold">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            {b.userName}
                          </span>
                          {user?.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                              {user.phone}
                            </span>
                          )}
                          <span>{tr('Seats', 'सिट')}: {b.seats.join(', ')}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirm({ bookingId: b.id, userName: b.userName, action: 'dismiss' })}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {tr('Dismiss', 'खारेज गर्नुहोस्')}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setConfirm({ bookingId: b.id, userName: b.userName, action: 'block' })}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            {tr('Block user', 'प्रयोगकर्ता ब्लक')}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )
            }
          </QueryView>
        </div>

        <div className="lg:col-span-4">
          <Card
            title={tr('AI anomaly rules', 'AI असमानता नियमहरू')}
            action={<BrainCircuit className="h-5 w-5 text-secondary dark:text-blue-300" />}
          >
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              {tr('Toggle real-time scoring rules evaluated on every checkout.', 'हरेक भुक्तानीमा जाँचिने वास्तविक समय नियमहरू।')}
            </p>
            <div className="space-y-3">
              {DEFAULT_RULES.map((r) => {
                const on = !!rules[r.id];
                return (
                  <div key={r.id} className="flex items-start justify-between gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {r.id} · {tr(r.name, r.nameNe)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{r.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`Toggle ${r.id}`}
                      onClick={() => toggleRule(r.id)}
                      className={cn(
                        'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                        on ? 'bg-success' : 'bg-slate-300 dark:bg-white/20',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                          on ? 'left-[22px]' : 'left-0.5',
                        )}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <ConfirmModal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleResolve}
        loading={busy}
        danger={confirm?.action === 'block'}
        title={
          confirm?.action === 'block'
            ? tr('Block user & cancel booking?', 'प्रयोगकर्ता ब्लक र बुकिङ रद्द गर्ने हो?')
            : tr('Dismiss fraud flag?', 'धोकाधडी झण्डा हटाउने हो?')
        }
        message={
          confirm?.action === 'block'
            ? tr(
                `${confirm?.userName} will be blocked from logging in and seats will be released.`,
                `${confirm?.userName} लाई ब्लक गरिनेछ र सिटहरू खाली गरिनेछ।`,
              )
            : tr(
                `Booking #${confirm?.bookingId} will be marked confirmed.`,
                `बुकिङ #${confirm?.bookingId} लाई प्रमाणित गरिनेछ।`,
              )
        }
        confirmLabel={confirm?.action === 'block' ? tr('Block & cancel', 'ब्लक गर्नुहोस्') : tr('Dismiss', 'खारेज गर्नुहोस्')}
      />
    </div>
  );
}
