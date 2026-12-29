import { lazy, useState } from 'react';
import { Clock, DollarSign, MapPin, Users } from 'lucide-react';
import { DEMO_ROUTE_OPTIONS, type RouteOption } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/utils/format';
import { SceneWrapper } from './three/SceneGuard';

const SmartRoute3D = lazy(() => import('./three/SmartRoute3D'));

export default function SolutionSection() {
  const { tr } = useT();
  const dark = useThemeStore((s) => s.theme === 'dark');
  const [mode, setMode] = useState<RouteOption['id']>('best');
  const current = DEMO_ROUTE_OPTIONS.find((r) => r.id === mode) ?? DEMO_ROUTE_OPTIONS[0];

  const chips = [
    { icon: Clock, en: 'Estimated Arrival', ne: 'अनुमानित आगमन' },
    { icon: DollarSign, en: 'Fare Info', ne: 'भाडा जानकारी' },
    { icon: MapPin, en: 'Live Location', ne: 'लाइभ स्थान' },
    { icon: Users, en: 'Seat Availability', ne: 'सिट उपलब्धता' },
  ];

  const corridorFallback = (
    <svg viewBox="0 0 640 220" className="h-[260px] w-full sm:h-[300px]" aria-label="Kathmandu route corridor">
      <path
        d="M 40 150 Q 200 40 340 120 T 600 80"
        fill="none"
        stroke={dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,56,147,0.12)'}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        id="corridor-path"
        d="M 40 150 Q 200 40 340 120 T 600 80"
        fill="none"
        stroke={current.color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="10 8"
      />
      <circle r="7" fill="#FFFFFF" stroke={current.color} strokeWidth="3">
        <animateMotion dur="4.5s" repeatCount="indefinite" path="M 40 150 Q 200 40 340 120 T 600 80" />
      </circle>
      {[
        { x: 40, y: 150, name: 'Kalanki' },
        { x: 340, y: 120, name: 'Ratna Park' },
        { x: 600, y: 80, name: 'Koteshwor' },
      ].map((st) => (
        <g key={st.name}>
          <circle cx={st.x} cy={st.y} r="16" fill={current.color} opacity="0.18" />
          <circle cx={st.x} cy={st.y} r="10" fill={current.color} />
          <circle cx={st.x} cy={st.y} r="4" fill="#FFFFFF" />
          <text
            x={st.x}
            y={st.y + 30}
            textAnchor="middle"
            fill={dark ? '#F8FAFC' : '#003893'}
            fontSize="13"
            fontWeight="800"
          >
            {st.name}
          </text>
        </g>
      ))}
    </svg>
  );

  return (
    <section id="solution" className="relative z-10 bg-paper py-8 dark:bg-navy sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-black/10 pb-5 dark:border-white/10 sm:flex-row sm:items-end sm:gap-6 sm:pb-10">
          <div className="max-w-2xl">
            <div className="mb-1.5 flex items-center gap-2 sm:mb-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:text-[11px]">
                {tr('The Solution', 'समाधान')}
              </span>
              <span className="text-[11px] font-bold text-secondary dark:text-accent sm:text-xs">· समाधान</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-secondary dark:text-white sm:text-5xl">
              {tr('One platform for ', 'हरेक यात्राको लागि ')}
              <span className="text-primary">{tr('every ride.', 'एक प्लेटफर्म।')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            {DEMO_ROUTE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={cn(
                  'min-h-[34px] rounded-full px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition sm:min-h-[42px] sm:px-5 sm:py-2.5 sm:text-xs',
                  mode === opt.id
                    ? 'bg-primary text-white shadow-md'
                    : 'border border-black/15 text-secondary hover:bg-black/5 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10',
                )}
              >
                {tr(opt.labelEn, opt.labelNe)}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive 3D Kathmandu Route Table + Live Metrics */}
        <div className="grid items-center gap-6 py-6 sm:gap-10 sm:py-10 lg:grid-cols-12 lg:gap-12">
          <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white/80 p-3 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-navy-800/80 sm:rounded-3xl sm:p-6 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between px-1 sm:mb-3 sm:px-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 sm:gap-2 sm:px-3 sm:py-1 sm:text-[11px]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 sm:h-2 sm:w-2" />
                {tr('3D Live Corridor', '3D लाइभ करिडोर')}
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:text-xs">
                {current.routeName} · {tr('Drag to rotate', 'घुमाउन तान्नुहोस्')}
              </span>
            </div>
            <SceneWrapper
              fallback={corridorFallback}
              className="h-[200px] w-full overflow-hidden rounded-xl sm:h-[320px] sm:rounded-2xl"
            >
              <SmartRoute3D activeMode={mode} dark={dark} />
            </SceneWrapper>
          </div>

          <div className="space-y-4 sm:space-y-6 lg:col-span-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-primary sm:text-xs">{current.routeName}</div>
              <div className="mt-0.5 text-xl font-black text-secondary dark:text-white sm:mt-1 sm:text-3xl">
                {tr(current.vehicleEn, current.vehicleNe)}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-y border-black/10 py-3.5 dark:border-white/15 sm:gap-4 sm:py-5">
              <div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:text-xs">{tr('Fare', 'भाडा')}</div>
                <div className="mt-0.5 text-lg font-black tabular-nums text-primary sm:mt-1 sm:text-2xl">रू {current.fareNpr}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:text-xs">{tr('Duration', 'समय')}</div>
                <div className="mt-0.5 text-lg font-black tabular-nums text-secondary dark:text-white sm:mt-1 sm:text-2xl">{current.durationMin}m</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:text-xs">{tr('Score', 'स्कोर')}</div>
                <div className="mt-0.5 text-lg font-black tabular-nums text-primary dark:text-accent sm:mt-1 sm:text-2xl">{current.score}/100</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-bold text-secondary dark:text-slate-300 sm:gap-x-6 sm:gap-y-2 sm:text-xs">
              {chips.map((c) => {
                const Icon = c.icon;
                return (
                  <span key={c.en} className="inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-primary dark:text-accent" />
                    {tr(c.en, c.ne)}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
