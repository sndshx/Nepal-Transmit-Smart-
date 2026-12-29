import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useRealtime } from '@/hooks/useRealtime';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as sosService from '@/services/sosService';
import { toast } from '@/store/notificationStore';
import { timeAgo } from '@/utils/format';

export default function Sos() {
  const user = useCurrentUser();
  const { tr } = useT();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | null>(null);

  const vehicle = cols.vehicles.all().find((v) => v.driverId === user.id);

  const q = useQuery(async () => {
    const all = await sosService.listSos();
    return all.filter((s) => s.userId === user.id);
  }, [user.id]);

  useRealtime('sos:alert', (alert) => {
    if (alert.userId === user.id) q.reload();
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const sendSos = async () => {
    setBusy(true);
    try {
      await sosService.triggerSos({
        userId: user.id,
        userName: user.name,
        role: 'driver',
        lat: vehicle?.lat ?? 27.7172,
        lng: vehicle?.lng ?? 85.324,
        message: tr(
          `Driver emergency SOS${vehicle ? ` (${vehicle.plate})` : ''}`,
          `चालक आपतकालीन SOS${vehicle ? ` (${vehicle.plate})` : ''}`,
        ),
        vehicleId: vehicle?.id,
      });
      setSent(true);
      toast.success(tr('SOS alert sent', 'SOS अलर्ट पठाइयो'), tr('Admin and operator have been notified.', 'प्रशासक र अपरेटरलाई सूचित गरियो।'));
      q.reload();
    } finally {
      setBusy(false);
      setCountdown(null);
    }
  };

  const startCountdown = () => {
    if (busy || countdown !== null) return;
    setSent(false);
    setCountdown(3);
    timerRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = null;
          void sendSos();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelCountdown = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setCountdown(null);
  };

  const emergencyNumbers = [
    { label: tr('Nepal Police', 'नेपाल प्रहरी'), number: '100' },
    { label: tr('Ambulance', 'एम्बुलेन्स'), number: '102' },
    { label: tr('Traffic Police', 'ट्राफिक प्रहरी'), number: '103' },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Driver SOS', 'चालक SOS')}
        subtitle={tr('आपतकालीन सहायता र अलर्ट', 'आपतकालीन सहायता र अलर्ट')}
      />

      {/* SOS trigger card */}
      <Card className="border-2 border-danger/30 bg-danger/5 text-center dark:bg-danger/10">
        {sent ? (
          <div className="space-y-3 py-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {tr('Help is on the way', 'सहायता आउँदैछ')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {tr('Your live location and vehicle ID were sent to dispatch & admin.', 'तपाईंको लाइभ स्थान र गाडी विवरण डिस्प्याच र प्रशासकलाई पठाइएको छ।')}
            </p>
            <Button variant="outline" size="sm" onClick={() => setSent(false)}>
              {tr('Done', 'ठीक छ')}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-3">
            <button
              type="button"
              disabled={busy}
              onClick={countdown !== null ? cancelCountdown : startCountdown}
              aria-label={tr('Trigger SOS alert', 'SOS अलर्ट पठाउनुहोस्')}
              className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-full bg-danger text-white shadow-lift transition active:scale-95"
            >
              <ShieldAlert className="h-9 w-9" />
              <span className="mt-1 text-lg font-extrabold">
                {countdown !== null ? countdown : 'SOS'}
              </span>
            </button>
            <div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {countdown !== null
                  ? tr(`Sending SOS in ${countdown}s... Tap to cancel`, `${countdown} सेकेन्डमा पठाइँदैछ... रद्द गर्न ट्याप गर्नुहोस्`)
                  : tr('Tap SOS for 3-second emergency alert', '३ सेकेन्डको आपतकालीन अलर्टको लागि SOS ट्याप गर्नुहोस्')}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {vehicle ? `${tr('Vehicle', 'गाडी')}: ${vehicle.plate}` : tr('No vehicle linked', 'गाडी लिङ्क छैन')}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Emergency numbers */}
      <Card title={tr('Emergency numbers (Nepal)', 'आपतकालीन नम्बरहरू (नेपाल)')}>
        <div className="grid grid-cols-3 gap-2">
          {emergencyNumbers.map((e) => (
            <a
              key={e.number}
              href={`tel:${e.number}`}
              className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 p-3 text-center transition hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <PhoneCall className="h-4 w-4 text-primary" />
              <span className="text-base font-extrabold text-slate-900 dark:text-white">{e.number}</span>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{e.label}</span>
            </a>
          ))}
        </div>
      </Card>

      {/* Own SOS alerts */}
      <Card title={tr('Your SOS alerts', 'तपाईंका SOS अलर्टहरू')}>
        <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
          {(alerts) =>
            alerts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr('No SOS alerts triggered yet.', 'अहिलेसम्म कुनै SOS अलर्ट पठाइएको छैन।')}
              </p>
            ) : (
              <div className="space-y-2">
                {alerts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{a.message}</p>
                      <p className="text-[10px] text-slate-400">{timeAgo(a.createdAt)}</p>
                    </div>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </div>
                ))}
              </div>
            )
          }
        </QueryView>
      </Card>
    </div>
  );
}
