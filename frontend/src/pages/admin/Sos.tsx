import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Radio, ShieldAlert, Volume2 } from 'lucide-react';
import SosFeed from '@/components/admin/SosFeed';
import Button from '@/components/common/Button';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useRealtime } from '@/hooks/useRealtime';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { useQuery } from '@/services/db';
import { listSos, triggerSos } from '@/services/sosService';
import { toast } from '@/store/notificationStore';
import type { SosAlert } from '@/types/sos';
import { cn } from '@/utils/format';

const KTM_SPOTS = [
  { name: 'Kalanki Chowk', lat: 27.6934, lng: 85.2815 },
  { name: 'Ratna Park', lat: 27.7051, lng: 85.3144 },
  { name: 'Koteshwor', lat: 27.6756, lng: 85.3459 },
  { name: 'Lagankhel', lat: 27.6667, lng: 85.3228 },
  { name: 'Chabahil', lat: 27.7186, lng: 85.3489 },
];

export default function Sos() {
  const { tr } = useT();
  const actor = useCurrentUser().name;
  const reducedMotion = useReducedMotion();
  const q = useQuery(() => listSos(), []);
  const [liveBanner, setLiveBanner] = useState<SosAlert | null>(null);
  const [simulating, setSimulating] = useState(false);

  useRealtime('sos:alert', (alert) => {
    setLiveBanner(alert);
    q.reload();
    toast.error(`🚨 ${tr('Incoming SOS', 'नयाँ SOS अलर्ट')}`, `${alert.userName}: ${alert.message}`);
  });

  const simulateSos = async () => {
    setSimulating(true);
    try {
      const passengers = cols.users.all().filter((u) => u.role === 'passenger');
      const p = passengers[Math.floor(Math.random() * passengers.length)] ?? { id: 'u-p1', name: 'Sita Gurung' };
      const spot = KTM_SPOTS[Math.floor(Math.random() * KTM_SPOTS.length)];
      const vehicle = cols.vehicles.all()[0];
      await triggerSos({
        userId: p.id,
        userName: p.name,
        role: 'passenger',
        lat: spot.lat + (Math.random() - 0.5) * 0.004,
        lng: spot.lng + (Math.random() - 0.5) * 0.004,
        message: tr(`Emergency near ${spot.name} — immediate assistance requested`, `${spot.name} नजिक आपतकालीन सहयोग आवश्यक`),
        vehicleId: vehicle?.id,
      });
    } catch (e) {
      toast.error(tr('Simulation failed', 'सिमुलेशन असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('SOS & Emergency Dispatch', 'SOS र आपतकालीन नियन्त्रण')}
        subtitle={tr('यात्रु तथा चालक आपतकालीन अलर्ट निगरानी', 'यात्रु तथा चालक आपतकालीन अलर्ट निगरानी')}
        actions={
          <Button variant="danger" loading={simulating} onClick={simulateSos}>
            <Radio className="h-4 w-4" />
            {tr('Simulate incoming SOS', 'नमूना SOS पठाउनुहोस्')}
          </Button>
        }
      />

      {liveBanner && (
        <div
          role="alert"
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-danger bg-danger/10 px-4 py-3 text-danger dark:bg-danger/20',
            !reducedMotion && 'animate-pulse',
          )}
        >
          <div className="flex items-center gap-3">
            <Volume2 className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-extrabold">
                🚨 {tr('LIVE SOS ALERT', 'प्रत्यक्ष SOS अलर्ट')}: {liveBanner.userName}
              </p>
              <p className="text-xs font-medium">{liveBanner.message}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => setLiveBanner(null)}>
            {tr('Acknowledge', 'स्वीकार गर्नुहोस्')}
          </Button>
        </div>
      )}

      <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
        {(alerts) => (
          <>
            {alerts.some((a) => a.status === 'active') && !liveBanner && (
              <div className="flex items-center gap-2 rounded-xl bg-warning/15 px-4 py-2.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                {tr('Active SOS alerts require immediate assignment or resolution.', 'सक्रिय SOS अलर्टमा तुरुन्त कारबाही आवश्यक छ।')}
              </div>
            )}
            <SosFeed alerts={alerts} actor={actor} />
          </>
        )}
      </QueryView>
    </div>
  );
}
