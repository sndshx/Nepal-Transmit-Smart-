import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { FEATURE_TABS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';
import type { FeatureTabId } from './ForEveryoneSection';

interface KeyFeaturesSectionProps {
  activeTab: FeatureTabId;
  onTabChange: (tab: FeatureTabId) => void;
}

export default function KeyFeaturesSection({ activeTab, onTabChange }: KeyFeaturesSectionProps) {
  const { tr } = useT();
  const current = FEATURE_TABS.find((t) => t.id === activeTab) ?? FEATURE_TABS[0];

  return (
    <section id="features" className="relative z-10 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Key Features', 'मुख्य सुविधाहरू')}
          nepaliSub="सुविधाहरू"
          title={tr('77+ features engineered for Nepal.', 'नेपालका लागि ७७+ आधुनिक सुविधाहरू।')}
          description={tr(
            'Explore every capability across Passenger, Driver & Operator, Admin, and Platform Security.',
            'यात्रु, चालक र अपरेटर, प्रशासक र प्लेटफर्म सुरक्षाका सबै सुविधाहरू हेर्नुहोस्।',
          )}
        />

        {/* Tabs */}
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {FEATURE_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id as FeatureTabId)}
                className={cn(
                  'rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider transition sm:text-sm',
                  active
                    ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                    : 'border border-black/10 bg-white/75 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200',
                )}
              >
                {tr(tab.labelEn, tab.labelNe)} ({tab.items.length})
              </button>
            );
          })}
        </div>

        {/* Bento Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          >
            {current.items.map(([en, ne], i) => {
              const isFeatured = i === 0 || i === 7 || i === 14;
              return (
                <TiltCard
                  key={en}
                  className={cn('p-4 sm:p-5', isFeatured && 'sm:col-span-2 bg-gradient-to-br from-primary/10 via-white/80 to-accent/10 dark:from-primary/20 dark:via-white/5 dark:to-accent/10')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-primary/10 text-xs font-black text-primary dark:bg-primary/20 dark:text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {isFeatured && <Sparkles className="h-4 w-4 text-accent" />}
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                    {tr(en, ne)}
                  </h3>
                </TiltCard>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
