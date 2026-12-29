import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bus } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import SectionHeading from './SectionHeading';
import { useIsMobile, usePrefersReducedMotion } from './three/SceneGuard';

gsap.registerPlugin(ScrollTrigger);

export default function HowItWorksSection() {
  const { tr } = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const mobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (mobile || reduced || !containerRef.current || !trackRef.current) return;
    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

      gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          pin: true,
          scrub: 0.8,
          end: () => `+=${getDist()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => setProgress(self.progress),
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [mobile, reduced]);

  return (
    <section id="how-it-works" ref={containerRef} className="relative z-10 overflow-hidden py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('How It Works', 'कसरी काम गर्छ')}
          nepaliSub="कसरी काम गर्छ"
          title={tr('From search to smooth arrival in 9 steps.', '९ सरल चरणमा स्मार्ट यात्रा।')}
          description={tr(
            'Scroll through the complete commuter journey powered by live telemetry and digital QR boarding.',
            'खोजदेखि सुरक्षित आगमनसम्मको सम्पूर्ण यात्रा प्रक्रिया।',
          )}
        />
      </div>

      {/* Desktop Pinned Horizontal Timeline */}
      {!mobile && !reduced ? (
        <div className="relative mt-6">
          <div className="mx-auto mb-6 max-w-7xl px-6">
            <div className="relative h-2 w-full rounded-full bg-black/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-75"
                style={{ width: `${Math.max(6, progress * 100)}%` }}
              />
              <div
                className="absolute -top-4 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg"
                style={{ left: `${Math.max(4, Math.min(96, progress * 100))}%` }}
              >
                <Bus className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div ref={trackRef} className="flex gap-6 px-12 will-change-transform">
            {HOW_IT_WORKS_STEPS.map((step, i) => (
              <div
                key={step.en}
                className="w-[310px] shrink-0 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-soft backdrop-blur-xl dark:border-white/15 dark:bg-white/5"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-sm font-black text-white">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{tr(step.en, step.ne)}</h3>
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{tr(step.descEn, step.descNe)}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Mobile Vertical Timeline */
        <div className="mx-auto max-w-2xl space-y-4 px-4">
          {HOW_IT_WORKS_STEPS.map((step, i) => (
            <div
              key={step.en}
              className="flex gap-4 rounded-3xl border border-black/10 bg-white/80 p-5 shadow-soft dark:border-white/15 dark:bg-white/5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-xs font-black text-white">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{tr(step.en, step.ne)}</h3>
                <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">{tr(step.descEn, step.descNe)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
