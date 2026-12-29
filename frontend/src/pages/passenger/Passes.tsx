import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Award, CheckCircle2, Gift, Sparkles, TicketCheck, Wallet as WalletIcon } from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as walletService from '@/services/walletService';
import * as routeService from '@/services/routeService';
import { useWalletStore } from '@/store/walletStore';
import { toast } from '@/store/notificationStore';
import { fmtDate, npr } from '@/utils/format';

function getTier(points: number) {
  if (points >= 300) return { name: 'Gold', nameNe: 'गोल्ड', tone: 'accent' as const, next: null };
  if (points >= 100) return { name: 'Silver', nameNe: 'सिल्भर', tone: 'secondary' as const, next: 300 - points };
  return { name: 'Bronze', nameNe: 'ब्रोन्ज', tone: 'neutral' as const, next: 100 - points };
}

export default function Passes() {
  const user = useCurrentUser();
  const { lang, tr } = useT();
  const navigate = useNavigate();
  const syncWallet = useWalletStore((s) => s.sync);

  const walletQ = useQuery(() => walletService.getWallet(user.id), [user.id]);
  const routesQ = useQuery(() => routeService.listRoutes({ activeOnly: true }), []);

  const [routeId, setRouteId] = useState('');
  const [buying, setBuying] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const handleBuyPass = async () => {
    setBuying(true);
    try {
      await walletService.buyMonthlyPass(user.id, routeId || undefined);
      syncWallet(user.id);
      toast.success(tr('Monthly pass activated!', 'मासिक पास सक्रिय भयो!'));
    } catch (e) {
      if (e instanceof Error && e.message === 'INSUFFICIENT_BALANCE') {
        toast.warning(tr('Insufficient wallet balance', 'वालेटमा पर्याप्त रकम छैन'), tr('Top up to buy your pass.', 'पास किन्न वालेट रिचार्ज गर्नुहोस्।'));
        navigate('/app/wallet?returnTo=/app/passes');
      } else {
        toast.error(e instanceof Error ? e.message : tr('Purchase failed', 'खरिद असफल'));
      }
    } finally {
      setBuying(false);
    }
  };

  const handleRedeem = async (points: number) => {
    if (points < 10) {
      toast.info(tr('Need at least 10 points to redeem', 'रिडिम गर्न कम्तीमा १० अंक चाहिन्छ'));
      return;
    }
    setRedeeming(true);
    try {
      await walletService.redeemPoints(user.id, points);
      syncWallet(user.id);
      toast.success(tr('Points redeemed!', 'अंक रिडिम भयो!'), `${npr(Math.floor(points / 10), lang)} ${tr('added to wallet', 'वालेटमा थपियो')}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Redeem failed', 'रिडिम असफल'));
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Passes & Rewards', 'पास र पुरस्कार')}</h1>
          <p className="subtle mt-0.5 text-xs">{tr('Save on daily commutes and redeem loyalty points', 'दैनिक यात्रामा बचत र अंक रिडिम गर्नुहोस्')}</p>
        </div>
        <Link to="/app/wallet">
          <Button size="sm" variant="outline">
            <WalletIcon className="h-4 w-4" aria-hidden />
            {tr('Wallet', 'वालेट')}
          </Button>
        </Link>
      </div>

      <QueryView q={walletQ} skeleton={<SkeletonCards count={2} />}>
        {(wallet) => {
          const activePass = wallet.pass && new Date(wallet.pass.validTill).getTime() > Date.now() ? wallet.pass : null;
          const tier = getTier(wallet.points);
          const redeemable = Math.floor(wallet.points / 10) * 10;
          const lowBalance = wallet.balance < walletService.PASS_PRICE;

          return (
            <div className="space-y-4">
              {/* Active pass or purchase */}
              {activePass ? (
                <Card className="space-y-3 border border-success/30 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-navy-700">
                  <div className="flex items-center justify-between">
                    <Badge tone="success" dot>
                      <CheckCircle2 className="h-3 w-3" aria-hidden />
                      {tr('Active Monthly Pass', 'सक्रिय मासिक पास')}
                    </Badge>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {tr('Valid till', 'मान्य मिति')} {fmtDate(activePass.validTill)}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-white p-2.5 shadow-soft">
                      <QRCodeSVG value={`PASS:${user.id}:${activePass.validTill}`} size={88} />
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {activePass.routeId
                          ? (routesQ.data?.find((r) => r.id === activePass.routeId)?.name ?? activePass.routeId)
                          : tr('All Valley Routes', 'उपत्यकाका सबै रुट')}
                      </p>
                      <p className="mt-1">{tr('Scan this QR when boarding to ride cashless.', 'गाडी चढ्दा यो QR स्क्यान गर्नुहोस्।')}</p>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card title={tr('Buy Monthly Pass', 'मासिक पास किन्नुहोस्')} action={<Badge tone="primary">{npr(walletService.PASS_PRICE, lang)}</Badge>}>
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {tr('Unlimited rides for 30 days on your selected route or all routes.', 'छानिएको रुट वा सबै रुटमा ३० दिन असीमित यात्रा।')}
                    </p>

                    <Select
                      label={tr('Route (optional)', 'रुट (ऐच्छिक)')}
                      value={routeId}
                      onChange={(e) => setRouteId(e.target.value)}
                      options={[
                        { value: '', label: tr('All routes (Valley-wide)', 'सबै रुट (उपत्यकाभर)') },
                        ...(routesQ.data ?? []).map((r) => ({ value: r.id, label: lang === 'ne' ? r.nameNe : r.name })),
                      ]}
                    />

                    {lowBalance ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-warning/15 p-3 text-xs font-semibold text-amber-800 dark:text-amber-300">
                        <span>{tr('Low balance:', 'कम मौज्दात:')} {npr(wallet.balance, lang)}</span>
                        <Link to="/app/wallet?returnTo=/app/passes">
                          <Button size="sm" variant="accent">{tr('Top up', 'रिचार्ज')}</Button>
                        </Link>
                      </div>
                    ) : null}

                    <Button full loading={buying} onClick={handleBuyPass}>
                      <TicketCheck className="h-4 w-4" aria-hidden />
                      {tr('Buy pass for', 'पास किन्नुहोस्')} {npr(walletService.PASS_PRICE, lang)}
                    </Button>
                  </div>
                </Card>
              )}

              {/* Loyalty & Rewards */}
              <Card title={tr('Rewards & Tiers', 'पुरस्कार र तह')} action={<Badge tone={tier.tone}>{lang === 'ne' ? tier.nameNe : tier.name}</Badge>}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3.5 dark:bg-navy-700/60">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden />
                        {tr('Available Points', 'उपलब्ध अंक')}
                      </p>
                      <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{wallet.points} pts</p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={redeeming}
                      disabled={redeemable < 10}
                      onClick={() => handleRedeem(redeemable)}
                    >
                      <Gift className="h-4 w-4" aria-hidden />
                      {tr('Redeem', 'रिडिम')} ({npr(Math.floor(redeemable / 10), lang)})
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    {[
                      { label: 'Bronze', range: '0–99', active: wallet.points < 100 },
                      { label: 'Silver', range: '100–299', active: wallet.points >= 100 && wallet.points < 300 },
                      { label: 'Gold', range: '300+', active: wallet.points >= 300 },
                    ].map((b) => (
                      <div
                        key={b.label}
                        className={`rounded-xl border p-2 ${b.active ? 'border-accent bg-accent/15 font-bold text-slate-900 dark:text-white' : 'border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400'}`}
                      >
                        <Award className="mx-auto mb-1 h-4 w-4 text-accent" aria-hidden />
                        <p>{b.label}</p>
                        <p className="text-[10px]">{b.range} pts</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-black/5 p-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                    <p className="font-bold text-slate-900 dark:text-white">{tr('Ways to earn', 'अंक कमाउने तरिका')}</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      <li>{tr('Earn 1 point per रू 10 spent on bookings', 'बुकिङमा हरेक रू १० खर्चमा १ अंक')}</li>
                      <li>{tr('10 points = रू 1 wallet credit', '१० अंक = रू १ वालेट क्रेडिट')}</li>
                      {tier.next !== null && (
                        <li>{tier.next} {tr('more points to next tier', 'अंक अर्को तहको लागि')}</li>
                      )}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
