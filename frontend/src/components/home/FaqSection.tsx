import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import SectionHeading from './SectionHeading';

export default function FaqSection() {
  const { tr } = useT();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="relative z-10 py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          badge="FAQ"
          nepaliSub="बारम्बार सोधिने प्रश्न"
          title={tr('Frequently asked questions.', 'तपाईंको जिज्ञासाको समाधान।')}
        />

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div
                key={item.qEn}
                className="overflow-hidden rounded-2xl border border-black/10 bg-white/80 backdrop-blur-xl dark:border-white/15 dark:bg-white/5"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                    {tr(item.qEn, item.qNe)}
                  </span>
                  <ChevronDown className={cn('h-5 w-5 shrink-0 text-primary transition-transform', open && 'rotate-180')} />
                </button>
                {open && (
                  <div className="border-t border-black/5 px-6 pb-5 pt-3 text-sm font-medium leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                    {tr(item.aEn, item.aNe)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
