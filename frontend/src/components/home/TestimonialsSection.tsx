import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { TESTIMONIALS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import SectionHeading from './SectionHeading';

export default function TestimonialsSection() {
  const { tr } = useT();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="testimonials" className="relative z-10 py-8 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <SectionHeading
          badge={tr('Community Voices', 'प्रयोगकर्ता अनुभव')}
          nepaliSub="प्रशंसापत्र"
          title={tr('Trusted by commuters and operators.', 'यात्रु र सवारी सञ्चालकको विश्वास।')}
        />

        <div className="relative mx-auto max-w-3xl py-2 sm:py-4">
          <Quote className="mx-auto mb-3 h-7 w-7 text-primary/35 dark:text-accent/35 sm:mb-5 sm:h-9 sm:w-9" />

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <p className="text-base font-bold leading-relaxed text-secondary dark:text-white sm:text-2xl">
                “{TESTIMONIALS[active].quoteEn}”
              </p>
              <p className="mt-2.5 text-sm font-semibold text-primary dark:text-accent sm:mt-4 sm:text-base">
                “{TESTIMONIALS[active].quoteNe}”
              </p>

              <div className="mt-5 inline-flex flex-col items-center sm:mt-7">
                <div className="text-sm font-extrabold text-secondary dark:text-white sm:text-base">{TESTIMONIALS[active].name}</div>
                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 sm:text-xs">
                  {tr(TESTIMONIALS[active].roleEn, TESTIMONIALS[active].roleNe)}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex justify-center gap-2 sm:mt-7">
            {TESTIMONIALS.map((tItem, idx) => (
              <button
                key={tItem.name}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show testimonial ${idx + 1}`}
                className={cn(
                  'h-2 rounded-full transition-all',
                  active === idx ? 'w-8 bg-primary dark:bg-accent' : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/25',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
