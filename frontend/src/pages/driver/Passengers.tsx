import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Armchair } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import LoadCounter from '@/components/driver/LoadCounter';
import NoVehicleState from '@/components/driver/NoVehicleState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as vehicleService from '@/services/vehicleService';
import { toast } from '@/store/notificationStore';

export default function Passengers() {
  const user = useCurrentUser();
  const { tr } = useT();
  const [busy, setBusy] = useState(false);

  const q = useQuery(() => vehicleService.listVehicles({ driverId: user.id }), [user.id]);

  const handleLoadChange = async (vehicleId: string, nextLoad: number) => {
    setBusy(true);
    try {
      await vehicleService.setLoad(vehicleId, nextLoad);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Failed to update load', 'यात्रु संख्या अद्यावधिक गर्न सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Passenger load', 'यात्रु संख्या')}
        subtitle={tr('गाडीमा चढेका र ओर्लिएका यात्रु', 'गाडीमा चढेका र ओर्लिएका यात्रु')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
        {(vehicles) => {
          const vehicle = vehicles[0];
          if (!vehicle) {
            return <Card padded={false}><NoVehicleState /></Card>;
          }

          return (
            <div className="space-y-4">
              <Card className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-xs font-bold text-slate-400">{tr('Assigned vehicle', 'तोकिएको गाडी')}</p>
                  <p className="text-base font-extrabold text-slate-900 dark:text-white">{vehicle.plate}</p>
                </div>
                <Badge tone="secondary">{vehicle.type}</Badge>
              </Card>

              <LoadCounter
                load={vehicle.load}
                capacity={vehicle.capacity}
                busy={busy}
                onChange={(next) => handleLoadChange(vehicle.id, next)}
              />

              <Link
                to="/driver/seats"
                className="card flex items-center justify-between p-4 text-sm font-bold text-slate-800 transition hover:border-primary/40 dark:text-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Armchair className="h-4 w-4 text-primary" />
                  {tr('Manage individual seats', 'सिट अनुसार अद्यावधिक गर्नुहोस्')}
                </span>
                <span className="text-xs font-bold text-primary">{tr('Open →', 'खोल्नुहोस् →')}</span>
              </Link>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
