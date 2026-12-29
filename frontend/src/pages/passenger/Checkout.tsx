import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, Smartphone, Wallet as WalletIcon } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { getTrip } from '@/services/tripService';
import { getWallet } from '@/services/walletService';
import { createBooking } from '@/services/bookingService';
import { cols } from '@/services/collections';
import { useBookingStore } from '@/store/bookingStore';
import type { PayMethod } from '@/types/booking';
import { calcFare } from '@/utils/fare';
import { cn, fmtDateTime, npr } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import FareBreakdown from '@/components/passenger/FareBreakdown';
import QueryView from '@/components/common/QueryView';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Modal from '@/components/common/Modal';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Checkout() {
  const nav = useNavigate();
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const draft = useBookingStore();

  const [method, setMethod] = useState<PayMethod>(draft.method || 'wallet');
  const [paying, setPaying] = useState(false);
  const [insufficient, setInsufficient] = useState(false);
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const tripQ = useQuery(() => (draft.tripId ? getTrip(draft.tripId) : Promise.resolve(undefined)), [draft.tripId]);
  const walletQ = useQuery(() => getWallet(user.id), [user.id]);

  if (!draft.tripId || !draft.seats.length) {
    return (
      <EmptyState
        title={tr('No seats selected', 'कुनै सिट छानिएको छैन')}
        message={tr('Pick a route and seats before checking out.', 'भुक्तानी गर्नुअघि रुट र सिट छान्नुहोस्।')}
        action={
          <Link to="/app/search">
            <Button size="sm">{tr('Search routes', 'रुट खोज्नुहोस्')}</Button>
          </Link>
        }
      />
    );
  }

  const executeBooking = async () => {
    if (!draft.tripId) return;
    setPaying(true);
    setInsufficient(false);
    try {
      const res = await createBooking({
        userId: user.id,
        tripId: draft.tripId,
        seats: draft.seats,
        method,
        passengerType: draft.passengerType,
      });
      draft.reset();
      toast.success(tr('Booking confirmed!', 'बुकिङ पुष्टि भयो!'));
      nav(`/app/ticket/${res.booking.ticketId}`, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed';
      if (msg === 'INSUFFICIENT_BALANCE') {
        setInsufficient(true);
        toast.error(tr('Insufficient wallet balance', 'वालेटमा पर्याप्त रकम छैन'));
      } else if (msg.toLowerCase().includes('taken') || msg.toLowerCase().includes('seat')) {
        toast.error(tr('Seats already taken', 'सिट पहिले नै बुक भइसकेको छ'), msg);
        nav(`/app/book/${draft.tripId}`);
      } else {
        toast.error(tr('Booking failed', 'बुकिङ असफल भयो'), msg);
      }
    } finally {
      setPaying(false);
    }
  };

  const handlePayClick = () => {
    draft.set({ method });
    if (method === 'wallet') {
      executeBooking();
    } else {
      setPin('');
      setPinError('');
      setGatewayOpen(true);
    }
  };

  const confirmGateway = () => {
    if (pin.trim() !== '1234') {
      setPinError(tr('Invalid PIN. Use mock PIN 1234.', 'गलत पिन। डेमो पिन 1234 प्रयोग गर्नुहोस्।'));
      return;
    }
    setGatewayOpen(false);
    executeBooking();
  };

  const methods: { id: PayMethod; label: string; sub: string; icon: JSX.Element }[] = [
    {
      id: 'wallet',
      label: tr('NTS Wallet', 'NTS वालेट'),
      sub: walletQ.data ? `${tr('Balance', 'ब्यालेन्स')}: ${npr(walletQ.data.balance, lang)}` : '—',
      icon: <WalletIcon className="h-4 w-4 text-primary" />,
    },
    {
      id: 'esewa',
      label: 'eSewa',
      sub: tr('Mock PIN: 1234', 'डेमो पिन: 1234'),
      icon: <Smartphone className="h-4 w-4 text-emerald-600" />,
    },
    {
      id: 'khalti',
      label: 'Khalti',
      sub: tr('Mock PIN: 1234', 'डेमो पिन: 1234'),
      icon: <Smartphone className="h-4 w-4 text-purple-600" />,
    },
  ];

  return (
    <QueryView q={tripQ} skeleton={<SkeletonCards count={3} />}>
      {(trip) => {
        if (!trip) return <EmptyState title={tr('Trip not found', 'ट्रिप भेटिएन')} />;
        const route = cols.routes.get(trip.routeId);
        const breakdown = route
          ? calcFare(route, { seats: draft.seats.length, type: draft.passengerType })
          : null;

        return (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {tr('Checkout', 'भुक्तानी')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {route ? (lang === 'ne' ? route.nameNe : route.name) : ''}
              </p>
            </div>

            {/* Summary */}
            <div className="card space-y-1 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('Departure', 'छुट्ने समय')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{fmtDateTime(trip.departure)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('Selected seats', 'छानिएका सिट')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{draft.seats.join(', ')}</span>
              </div>
            </div>

            {breakdown && <FareBreakdown breakdown={breakdown} />}

            {/* Insufficient balance alert */}
            {insufficient && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-xs text-red-900 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
              >
                <div className="flex items-center gap-2 font-extrabold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {tr('Insufficient wallet balance', 'वालेटमा पर्याप्त रकम छैन')}
                </div>
                <p>
                  {tr(
                    'Top up your wallet or switch to eSewa / Khalti to complete this booking.',
                    'यो बुकिङ पूरा गर्न वालेट रिचार्ज गर्नुहोस् वा eSewa / Khalti छान्नुहोस्।',
                  )}
                </p>
                <Link to="/app/wallet?returnTo=/app/checkout">
                  <Button size="sm" variant="primary">
                    {tr('Top up wallet', 'वालेट रिचार्ज गर्नुहोस्')}
                  </Button>
                </Link>
              </div>
            )}

            {/* Payment method */}
            <div className="card space-y-2.5 p-4" role="radiogroup" aria-label={tr('Payment method', 'भुक्तानी विधि')}>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {tr('Payment method', 'भुक्तानी विधि')}
              </h2>
              {methods.map((m) => {
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMethod(m.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-primary bg-primary/5 dark:bg-primary/15'
                        : 'border-black/10 hover:bg-slate-50 dark:border-white/15 dark:hover:bg-white/5',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {m.icon}
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white">{m.label}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.sub}</p>
                      </div>
                    </div>
                    {active && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
            </div>

            <Button full size="lg" loading={paying} onClick={handlePayClick}>
              {tr('Pay', 'भुक्तानी गर्नुहोस्')} {breakdown ? npr(breakdown.total, lang) : ''}
            </Button>

            {/* Mock gateway PIN sheet */}
            <Modal
              open={gatewayOpen}
              onClose={() => setGatewayOpen(false)}
              title={`${method === 'esewa' ? 'eSewa' : 'Khalti'} ${tr('Gateway', 'गेटवे')}`}
              size="sm"
              footer={
                <>
                  <Button variant="outline" onClick={() => setGatewayOpen(false)}>
                    {tr('Cancel', 'रद्द')}
                  </Button>
                  <Button onClick={confirmGateway}>
                    {tr('Confirm Payment', 'भुक्तानी पुष्टि')}
                  </Button>
                </>
              }
            >
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {tr('Enter mock gateway PIN (1234) to authorize payment of', 'भुक्तानी स्वीकृत गर्न डेमो पिन (1234) राख्नुहोस्:')}{' '}
                  <strong className="text-primary">{breakdown ? npr(breakdown.total, lang) : ''}</strong>
                </p>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  label={tr('Gateway PIN', 'गेटवे पिन')}
                  placeholder="1234"
                  icon={<Lock className="h-4 w-4" />}
                  value={pin}
                  error={pinError}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setPinError('');
                  }}
                />
              </div>
            </Modal>
          </div>
        );
      }}
    </QueryView>
  );
}
