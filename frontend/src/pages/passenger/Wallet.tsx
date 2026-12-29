import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, AlertCircle, CheckCircle2, TicketCheck } from 'lucide-react';
import WalletCard from '@/components/passenger/WalletCard';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Tabs from '@/components/common/Tabs';
import Badge, { statusTone } from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as walletService from '@/services/walletService';
import { useWalletStore } from '@/store/walletStore';
import { toast } from '@/store/notificationStore';
import { cn, fmtDateTime, npr } from '@/utils/format';

const QUICK_AMOUNTS = [100, 500, 1000, 2000];
const METHODS: ('eSewa' | 'Khalti' | 'Bank')[] = ['eSewa', 'Khalti', 'Bank'];

export default function Wallet() {
  const user = useCurrentUser();
  const { lang, tr } = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = params.get('returnTo');
  const syncWallet = useWalletStore((s) => s.sync);

  const walletQ = useQuery(() => walletService.getWallet(user.id), [user.id]);
  const txQ = useQuery(() => walletService.listTransactions(user.id), [user.id]);

  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<'eSewa' | 'Khalti' | 'Bank'>('eSewa');
  const [busy, setBusy] = useState(false);
  const [topUpError, setTopUpError] = useState<string | null>(null);
  const [topUpDone, setTopUpDone] = useState(false);
  const [txTab, setTxTab] = useState<'all' | 'topup' | 'payment' | 'reward'>('all');

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setTopUpError(tr('Enter a valid amount', 'मान्य रकम लेख्नुहोस्'));
      return;
    }
    setBusy(true);
    setTopUpError(null);
    try {
      await walletService.topUp(user.id, num, method);
      syncWallet(user.id);
      setTopUpDone(true);
      toast.success(tr('Wallet topped up', 'वालेट रिचार्ज भयो'), `${npr(num, lang)} · ${method}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Top-up failed', 'रिचार्ज असफल भयो');
      setTopUpError(msg);
      toast.error(tr('Top-up failed', 'रिचार्ज असफल'), msg);
    } finally {
      setBusy(false);
    }
  };

  const filteredTx = useMemo(() => {
    const list = txQ.data ?? [];
    if (txTab === 'all') return list;
    return list.filter((t) => t.type === txTab);
  }, [txQ.data, txTab]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('My Wallet', 'मेरो वालेट')}</h1>
          <p className="subtle mt-0.5 text-xs">{tr('Instant payments via eSewa, Khalti or Bank', 'eSewa, Khalti वा बैंकबाट तुरुन्त भुक्तानी')}</p>
        </div>
        <Link to="/app/passes">
          <Button size="sm" variant="outline">
            <TicketCheck className="h-4 w-4" aria-hidden />
            {tr('Passes', 'पास')}
          </Button>
        </Link>
      </div>

      <QueryView q={walletQ} skeleton={<SkeletonCards count={1} />}>
        {(w) => <WalletCard wallet={w} />}
      </QueryView>

      {returnTo && topUpDone && (
        <Card className="flex items-center justify-between gap-3 border border-success/30 bg-success/10 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-green-800 dark:text-green-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
            {tr('Balance added! Ready to continue.', 'रकम थपियो! अगाडि बढ्न तयार।')}
          </div>
          <Button size="sm" variant="success" onClick={() => navigate(returnTo)}>
            {tr('Continue to checkout', 'चेकआउटमा जानुहोस्')}
          </Button>
        </Card>
      )}

      {/* Top-up form */}
      <Card title={tr('Top up wallet', 'वालेट रिचार्ज गर्नुहोस्')}>
        <form onSubmit={handleTopUp} className="space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {QUICK_AMOUNTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setAmount(String(q));
                  setTopUpError(null);
                }}
                className={cn(
                  'rounded-xl border py-2 text-xs font-bold transition',
                  Number(amount) === q
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-slate-200 text-slate-700 hover:border-primary/50 dark:border-white/10 dark:text-slate-200',
                )}
              >
                {npr(q, lang)}
              </button>
            ))}
          </div>

          <Input
            type="number"
            label={tr('Custom amount (NPR)', 'आफूखुसी रकम (रू)')}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setTopUpError(null);
            }}
            hint={tr('Amounts above रू 20,000 are declined in demo mode.', 'डेमोमा रू २०,००० भन्दा बढी अस्वीकृत हुन्छ।')}
          />

          <div>
            <p className="mb-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {tr('Payment method', 'भुक्तानी माध्यम')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={cn(
                    'rounded-xl border py-2 text-xs font-bold transition',
                    method === m
                      ? 'border-secondary bg-secondary/10 text-secondary dark:border-blue-400 dark:text-blue-300'
                      : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300',
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {topUpError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-xs font-semibold text-danger dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{topUpError}</span>
            </div>
          )}

          <Button type="submit" full loading={busy}>
            {tr('Add money', 'रकम थप्नुहोस्')}
          </Button>
        </form>
      </Card>

      {/* Transactions */}
      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tr('Transactions', 'कारोबार विवरण')}
        </h2>

        <Tabs
          active={txTab}
          onChange={(id) => setTxTab(id as typeof txTab)}
          tabs={[
            { id: 'all', label: tr('All', 'सबै') },
            { id: 'topup', label: tr('Top-ups', 'रिचार्ज') },
            { id: 'payment', label: tr('Payments', 'भुक्तानी') },
            { id: 'reward', label: tr('Rewards', 'पुरस्कार') },
          ]}
        />

        <QueryView q={txQ} skeleton={<SkeletonCards count={2} />}>
          {() => {
            if (!filteredTx.length) {
              return (
                <EmptyState
                  title={tr('No transactions yet', 'कुनै कारोबार छैन')}
                  message={tr('Top up your wallet or book a ride to see activity.', 'वालेट रिचार्ज वा यात्रा बुक गर्नुहोस्।')}
                />
              );
            }
            return (
              <div className="space-y-2">
                {filteredTx.map((tx) => {
                  const isCredit = tx.amount >= 0;
                  return (
                    <Card key={tx.id} className="flex items-center justify-between gap-3 p-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                            isCredit ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary',
                          )}
                        >
                          {isCredit ? <ArrowDownLeft className="h-4 w-4" aria-hidden /> : <ArrowUpRight className="h-4 w-4" aria-hidden />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{tx.note}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {tx.method} · {fmtDateTime(tx.date)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn('text-sm font-extrabold', isCredit ? 'text-success' : 'text-slate-900 dark:text-white')}>
                          {isCredit ? '+' : '-'}{npr(Math.abs(tx.amount), lang)}
                        </p>
                        <Badge tone={statusTone(tx.status)} className="mt-0.5">{tx.status}</Badge>
                      </div>
                    </Card>
                  );
                })}
              </div>
            );
          }}
        </QueryView>
      </div>
    </div>
  );
}
