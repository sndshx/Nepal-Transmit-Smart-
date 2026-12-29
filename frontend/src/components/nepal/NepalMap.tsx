import { useState } from 'react';
import { cities } from '@/mocks/stops';
import { useT } from '@/i18n';
import Badge from '@/components/common/Badge';
import { cn } from '@/utils/format';

// Bounding box for Nepal (lon: 80.05..88.20, lat: 26.35..30.45)
const MIN_LNG = 80.05;
const MAX_LNG = 88.25;
const MIN_LAT = 26.3;
const MAX_LAT = 30.5;

const W = 800;
const H = 360;
const PAD_X = 36;
const PAD_Y = 28;

function project(lat: number, lng: number) {
  const x = PAD_X + ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (W - PAD_X * 2);
  const y = PAD_Y + ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (H - PAD_Y * 2);
  return { x, y };
}

// Simplified hand-drawn polygon outline of Nepal (west-to-east elongated)
const NEPAL_PATH =
  'M46,68 L74,46 L112,56 L154,78 L196,64 L244,94 L298,118 L348,136 L392,158 L446,162 L496,174 L544,178 L588,186 L636,198 L688,214 L738,208 L762,228 L754,264 L732,298 L718,326 L678,324 L624,316 L562,310 L504,300 L448,284 L388,268 L328,248 L266,226 L204,202 L144,178 L88,152 L54,124 L42,96 Z';

/** Interactive SVG map of Nepal with projected city pins, Live/Coming soon badges, tooltips, and legend. */
export default function NepalMap({ className }: { className?: string }) {
  const { tr, lang } = useT();
  const [activeId, setActiveId] = useState<string>('ktm');
  const active = cities.find((c) => c.id === activeId) ?? cities[0];

  return (
    <div className={cn('card relative overflow-hidden p-4 sm:p-6', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {tr('Nepal Transit Coverage Map', 'नेपाल ट्रान्जिट सेवा नक्सा')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tr('Hover or focus a city pin to inspect live status', 'विवरण हेर्न शहरको पिनमा होभर वा फोकस गर्नुहोस्')}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-success ring-4 ring-success/20" />
            {tr('Live now', 'सञ्चालनमा')}
          </span>
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent/20" />
            {tr('Coming soon', 'छिट्टै आउँदै')}
          </span>
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tr('Map of Nepal showing live and upcoming transit cities', 'नेपालको नक्सामा सक्रिय र आगामी शहरहरू')}
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="nepal-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DC143C" stopOpacity="0.14" />
              <stop offset="55%" stopColor="#003893" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#F4A300" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Subtle grid */}
          <g stroke="currentColor" strokeOpacity="0.06" strokeDasharray="4 4">
            <line x1="0" y1="120" x2={W} y2="120" />
            <line x1="0" y1="240" x2={W} y2="240" />
            <line x1="266" y1="0" x2="266" y2={H} />
            <line x1="533" y1="0" x2="533" y2={H} />
          </g>

          {/* Nepal border */}
          <path
            d={NEPAL_PATH}
            fill="url(#nepal-fill)"
            className="stroke-primary/50 dark:stroke-accent/60"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Corridor lines connecting live hubs */}
          {(() => {
            const ktm = project(27.7172, 85.324);
            const pkr = project(28.2096, 83.9856);
            const itr = project(26.6647, 87.2718);
            const btl = project(27.7006, 83.4483);
            return (
              <g stroke="#003893" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="5 5" fill="none">
                <path d={`M${ktm.x},${ktm.y} Q${(ktm.x + pkr.x) / 2},${ktm.y - 25} ${pkr.x},${pkr.y}`} />
                <path d={`M${ktm.x},${ktm.y} Q${(ktm.x + itr.x) / 2},${itr.y - 20} ${itr.x},${itr.y}`} />
                <path d={`M${pkr.x},${pkr.y} L${btl.x},${btl.y}`} />
              </g>
            );
          })()}

          {/* City pins */}
          {cities.map((c) => {
            const { x, y } = project(c.lat, c.lng);
            const isActive = c.id === active.id;
            const fill = c.live ? '#16A34A' : '#F4A300';
            return (
              <g
                key={c.id}
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${lang === 'ne' ? c.nameNe : c.name} — ${c.live ? tr('Live', 'सक्रिय') : tr('Coming soon', 'छिट्टै')}`}
                onMouseEnter={() => setActiveId(c.id)}
                onFocus={() => setActiveId(c.id)}
                onClick={() => setActiveId(c.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(c.id);
                  }
                }}
              >
                {c.live && (
                  <circle r="11" fill={fill} opacity="0.25" className="animate-ping" style={{ animationDuration: '2.6s' }} />
                )}
                <circle
                  r={isActive ? 8 : 6}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  className="transition-all"
                />
                <text
                  y={c.id === 'ltp' ? 18 : c.id === 'bkt' ? -12 : c.id === 'dhr' ? -11 : -12}
                  x={c.id === 'bkt' ? 12 : 0}
                  textAnchor="middle"
                  className="fill-slate-700 text-[11px] font-bold dark:fill-slate-200"
                >
                  {lang === 'ne' ? c.nameNe : c.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Active city tooltip card */}
        <div
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/5 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'h-3 w-3 rounded-full',
                active.live ? 'bg-success' : 'bg-accent',
              )}
            />
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {active.name} <span className="font-semibold text-slate-500 dark:text-slate-400">· {active.nameNe}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {active.lat.toFixed(2)}°N, {active.lng.toFixed(2)}°E
              </div>
            </div>
          </div>
          <Badge tone={active.live ? 'success' : 'accent'}>
            {active.live ? tr('Live Transit Network', 'सक्रिय सेवा सञ्जाल') : tr('Coming Soon · Phase 2/3', 'छिट्टै आउँदै · चरण २/३')}
          </Badge>
        </div>
      </div>
    </div>
  );
}
