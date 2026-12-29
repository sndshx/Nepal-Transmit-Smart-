import { Link } from 'react-router-dom';
import { Wallet as WalletIcon, Sparkles, TicketCheck, ArrowRight } from 'lucide-react';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';
import { fmtDate, npr } from '@/utils/format';
import type { Wallet } from '@/services/walletService';

interface WalletCardProps {
  wallet: Wallet;
  showPassLink?: boolean;
}

export default function WalletCard({ wallet, showPassLink = true }: WalletCardProps) {
  const { lang, tr } = useT();
  const hasActivePass = !!wallet.pass && new Date(wallet.pass.validTill).getTime() > Date.now();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-secondary via-secondary-600 to-navy-800 p-5 text-white shadow-lift">
      <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10 blur-xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-10 left-8 h-28 w-28 rounded-full bg-accent/20 blur-xl" aria-hidden />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
            <WalletIcon className="h-3.5 w-3.5" aria-hidden />
            {tr('Wallet balance', 'वालेट मौज्दात')}
          </p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight">{npr(wallet.balance, lang)}</p>
        </div>

        <div className="rounded-2xl bg-white/15 px-3 py-1.5 text-right backdrop-blur-sm">
          <p className="flex items-center justify-end gap-1 text-[11px] font-semibold text-amber-200">
            <Sparkles className="h-3 w-3" aria-hidden />
            {tr('Points', 'अंक')}
          </p>
          <p className="text-base font-extrabold">{wallet.points}</p>
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
        {hasActivePass && wallet.pass ? (
          <div className="flex items-center gap-2">
            <Badge tone="accent" dot>
              <TicketCheck className="h-3 w-3" aria-hidden />
              {tr('Monthly Pass Active', 'मासिक पास सक्रिय')}
            </Badge>
            <span className="text-xs text-blue-100">
              {tr('Till', 'सम्म')} {fmtDate(wallet.pass.validTill)}
            </span>
          </div>
        ) : (
          <span className="text-xs text-blue-100">
            {tr('No active pass · 10 pts = रू 1', 'सक्रिय पास छैन · १० अंक = रू १')}
          </span>
        )}

        {showPassLink && (
          <Link
            to="/app/passes"
            className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/25"
          >
            {tr('Passes & Rewards', 'पास र पुरस्कार')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
