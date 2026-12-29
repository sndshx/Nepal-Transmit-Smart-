import { useT } from '@/i18n';
import { cn } from '@/utils/format';

export default function LogosMarqueeSection() {
  const { tr } = useT();
  const items = [
    tr('Built for micro-buses', 'माइक्रो-बसका लागि निर्मित'),
    tr('Safa tempos', 'सफा टेम्पो'),
    tr('Buses', 'बसहरू'),
    'eSewa',
    'Khalti',
    'OpenStreetMap',
    tr('Works offline in the hills', 'पहाडमा अफलाइन पनि चल्ने'),
  ];

  return (
    <section aria-label="Ecosystem" className="relative z-10 overflow-hidden border-y border-black/10 bg-paper py-2.5 dark:border-white/10 dark:bg-navy sm:py-4">
      <div className="mx-auto max-w-7xl [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee flex items-center gap-6 sm:gap-8">
          {[...items, ...items, ...items].map((item, i) => (
            <div
              key={i}
              className={cn(
                'flex items-center gap-6 whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.18em] sm:gap-8 sm:text-sm sm:tracking-[0.2em]',
                i % 2 === 0 ? 'text-primary' : 'text-secondary dark:text-accent',
              )}
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-white/30" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
