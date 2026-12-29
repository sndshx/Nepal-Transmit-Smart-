import { Bus } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import { useT } from '@/i18n';

/** Shown when a driver has no vehicle assigned in cols.vehicles. */
export default function NoVehicleState() {
  const { tr } = useT();
  return (
    <EmptyState
      icon={<Bus className="h-7 w-7" />}
      title={tr('No vehicle assigned', 'कुनै गाडी तोकिएको छैन')}
      message={tr('Ask your operator to assign a vehicle', 'कृपया आफ्नो अपरेटरलाई गाडी तोक्न अनुरोध गर्नुहोस्')}
    />
  );
}
