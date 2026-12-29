import { lazy, Suspense, useState } from 'react';
import { NEPAL_CITIES_STATS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import SectionHeading from './SectionHeading';

const NepalRealMap = lazy(() => import('./NepalRealMap'));

export default function ServingNepalSection() {
  const { tr } = useT();
  const [selectedCity, setSelectedCity] = useState<string>('__all__');

  return (
    <section id="serving-nepal" className="relative z-10 bg-paper py-8 dark:bg-navy sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Nationwide Coverage', 'देशव्यापी सेवा')}
          nepaliSub="नेपालभर सेवा"
          title={tr('Serving all of Nepal.', 'हिमाल, पहाड र तराई — नेपालभर सेवा।')}
          description={tr(
            'Explore live transit corridors on the real map of Nepal. Tap any city to zoom in.',
            'नेपालको वास्तविक नक्सामा लाइभ यातायात सेवा हेर्नुहोस्। शहरमा क्लिक गरी जुम गर्नुहोस्।',
          )}
        />

        <div className="grid items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Real Interactive OpenStreetMap of Nepal */}
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="flex h-[240px] w-full items-center justify-center rounded-2xl bg-black/5 text-xs font-bold text-slate-500 dark:bg-white/5 sm:h-[420px] sm:rounded-3xl sm:text-sm">
                  {tr('Loading Nepal Map…', 'नेपाल नक्सा लोड हुँदैछ…')}
                </div>
              }
            >
              <NepalRealMap selectedCity={selectedCity} onSelectCity={setSelectedCity} />
            </Suspense>
          </div>

          {/* Open City Directory (Box-Free) */}
          <div className="divide-y divide-black/10 border-t border-black/10 dark:divide-white/10 dark:border-white/10 lg:col-span-5">
            {NEPAL_CITIES_STATS.slice(0, 7).map((city) => {
              const active = selectedCity === city.name || selectedCity.startsWith(city.name);
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => setSelectedCity(city.name)}
                  className={cn(
                    'flex w-full items-center justify-between py-2.5 text-left transition hover:px-2 sm:py-3.5',
                    active ? 'text-primary dark:text-accent' : 'text-secondary hover:text-primary dark:text-slate-200',
                  )}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
                      {city.live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
                      <span className={cn('relative inline-flex h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5', city.live ? 'bg-emerald-500' : 'bg-accent')} />
                    </span>
                    <span className="text-sm font-extrabold sm:text-base">{tr(city.name, city.nameNe)}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 sm:text-xs">
                    {city.routes} {tr('routes', 'रुट')} · {city.vehicles} {tr('vehicles', 'सवारी')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
