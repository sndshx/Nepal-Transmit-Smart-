import { Link } from 'react-router-dom';
import { Accessibility, Clock, ShieldCheck, AlertTriangle, ChevronRight } from 'lucide-react';
import type { TripOption } from '@/services/tripService';
import { useT } from '@/i18n';
import { cn, npr } from '@/utils/format';
import { fmtDuration } from '@/utils/eta';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import CrowdBadge from './CrowdBadge';
import JourneyScore from './JourneyScore';
import Badge from '@/components/common/Badge';

interface RouteCardProps {
  option: TripOption;
  to?: string;
  onClick?: () => void;
  highlight?: boolean;
  className?: string;
}

/** Search result card for a TripOption linking to RouteDetail. */
export default function RouteCard({ option, to, onClick, highlight, className }: RouteCardProps) {
  const { tr, lang } = useT();
  const { trip, route, vehicle, fare, minutes, departsInMin, crowd, delayMin, seatsLeft, score } = option;
  const href = to ?? `/app/route/${route.id}?tripId=${trip.id}`;

  const content = (
    <div
      className={cn(
        'card p-4 transition hover:-translate-y-0.5 hover:shadow-lift',
        highlight && 'ring-2 ring-primary/60 dark:ring-primary/70',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 p-1.5 dark:bg-white/5">
            <VehicleIcon type={vehicle?.type ?? route.vehicleType} className="h-9 w-auto" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: route.color }} />
              <h3 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                {lang === 'ne' ? route.nameNe : route.name}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {vehicle ? `${vehicle.plate} · ` : ''}
              {departsInMin <= 1
                ? tr('Departing now', 'अहिले छुट्दै')
                : tr(`In ${departsInMin} min`, `${departsInMin} मिनेटमा`)}
            </p>
          </div>
        </div>
        <JourneyScore result={score} compact />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge tone="neutral">
          <Clock className="h-3 w-3" />
          {fmtDuration(minutes)}
        </Badge>
        <CrowdBadge level={crowd} />
        {delayMin > 0 && (
          <Badge tone="warning">
            <AlertTriangle className="h-3 w-3" />+{delayMin}m
          </Badge>
        )}
        {vehicle?.accessible && (
          <Badge tone="secondary">
            <Accessibility className="h-3 w-3" />
            {tr('Wheelchair', 'ह्वीलचेयर')}
          </Badge>
        )}
        {vehicle?.womenSafe && (
          <Badge tone="success">
            <ShieldCheck className="h-3 w-3" />
            {tr('Women-safe', 'महिला-सुरक्षित')}
          </Badge>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5 dark:border-white/10">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold text-slate-800 dark:text-slate-200">{seatsLeft}</span>{' '}
          {tr('seats left', 'सिट बाँकी')}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-base font-extrabold text-primary">{npr(fare, lang)}</span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full text-left">
        {content}
      </button>
    );
  }
  return (
    <Link to={href} className="block">
      {content}
    </Link>
  );
}
