import { useState } from 'react';
import PublicPageShell from '@/components/home/PublicPageShell';
import KeyFeaturesSection from '@/components/home/KeyFeaturesSection';
import SmartAiSection from '@/components/home/SmartAiSection';
import TechStackSection from '@/components/home/TechStackSection';
import CtaBandSection from '@/components/home/CtaBandSection';
import type { FeatureTabId } from '@/components/home/ForEveryoneSection';
import { useT } from '@/i18n';

export default function Features() {
  const { tr } = useT();
  const [tab, setTab] = useState<FeatureTabId>('passenger');

  const highlights = [
    { val: '77+', labelEn: 'Built Features', labelNe: 'निर्मित सुविधाहरू' },
    { val: '4', labelEn: 'User Roles', labelNe: 'प्रयोगकर्ता भूमिका' },
    { val: 'AI', labelEn: 'Route Scoring', labelNe: 'स्मार्ट रुट स्कोर' },
    { val: 'Offline', labelEn: 'Hill Ready', labelNe: 'अफलाइन सपोर्ट' },
  ];

  return (
    <PublicPageShell>
      {/* Format 1: Editorial Split Header + 4-Metric Capability Strip */}
      <section className="relative overflow-hidden pt-24 pb-8 sm:pt-36 sm:pb-14">
        <div className="mx-auto grid max-w-7xl items-end gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:px-4 sm:py-1 sm:text-[11px]">
              {tr('Platform Capabilities', 'प्लेटफर्म क्षमताहरू')}
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-secondary dark:text-white sm:mt-4 sm:text-5xl lg:text-6xl">
              {tr('Features built for ', 'नेपालका लागि निर्मित ')}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {tr('every journey.', 'स्मार्ट सुविधाहरू।')}
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-lg">
              {tr(
                'Explore 77+ features across Passengers, Drivers & Operators, Admins, and our Smart AI Engine.',
                'यात्रु, चालक र अपरेटर, प्रशासक तथा स्मार्ट AI इन्जिनका ७७+ सुविधाहरू हेर्नुहोस्।',
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10 lg:col-span-5">
            {highlights.map((h) => (
              <div key={h.labelEn} className="p-3.5 sm:p-5">
                <div className="text-xl font-black text-primary dark:text-accent sm:text-2xl">{h.val}</div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {tr(h.labelEn, h.labelNe)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <KeyFeaturesSection activeTab={tab} onTabChange={setTab} />
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />
      <SmartAiSection />
      <TechStackSection />
      <CtaBandSection />
    </PublicPageShell>
  );
}
