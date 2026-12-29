import type { ScoreResult } from '@/utils/journeyScore';
import { SCORE_WEIGHTS } from '@/utils/journeyScore';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

const colorFor = (s: number) => (s >= 80 ? '#16A34A' : s >= 65 ? '#F4A300' : s >= 45 ? '#F59E0B' : '#DC2626');

/** Circular Smart Journey Score with optional weighted breakdown bars. */
export default function JourneyScore({ result, compact, className }: { result: ScoreResult; compact?: boolean; className?: string }) {
  const { tr } = useT();
  const r = compact ? 18 : 42; const size = compact ? 44 : 104; const circ = 2 * Math.PI * r;
  const bars = [
    { k: 'time', label: tr('Time', 'समय'), v: result.time, w: SCORE_WEIGHTS.time }, { k: 'fare', label: tr('Fare', 'भाडा'), v: result.fare, w: SCORE_WEIGHTS.fare },
    { k: 'crowd', label: tr('Crowd', 'भीड'), v: result.crowd, w: SCORE_WEIGHTS.crowd }, { k: 'delay', label: tr('Delay', 'ढिलाइ'), v: result.delay, w: SCORE_WEIGHTS.delay },
  ];
  return (
    <div className={cn('flex items-center gap-4', className)} aria-label={`Journey score ${result.score} out of 100`}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth={compact ? 5 : 9} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colorFor(result.score)} strokeWidth={compact ? 5 : 9} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - result.score / 100)} style={{ transition: 'stroke-dashoffset .8s' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center"><span className={cn('font-extrabold', compact ? 'text-xs' : 'text-2xl')}>{result.score}</span>{!compact && <span className="text-[10px] font-semibold text-slate-500">{result.label}</span>}</div>
      </div>
      {!compact && (
        <ul className="min-w-0 flex-1 space-y-1.5">
          {bars.map((b) => (
            <li key={b.k} className="flex items-center gap-2 text-xs"><span className="w-12 font-semibold text-slate-500">{b.label}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><span className="block h-full rounded-full" style={{ width: `${b.v}%`, background: colorFor(b.v) }} /></span>
              <span className="w-8 text-right font-bold">{Math.round(b.w * 100)}%</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}
