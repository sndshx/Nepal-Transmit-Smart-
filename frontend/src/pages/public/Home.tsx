import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Compass, Layers, Mail, Route, ArrowRight, ArrowUp } from 'lucide-react';
import NavbarSection from '@/components/home/NavbarSection';
import HeroSection from '@/components/home/HeroSection';
import LogosMarqueeSection from '@/components/home/LogosMarqueeSection';
import ProblemSection from '@/components/home/ProblemSection';
import SolutionSection from '@/components/home/SolutionSection';
import ServingNepalSection from '@/components/home/ServingNepalSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import CtaBandSection from '@/components/home/CtaBandSection';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/home/SectionHeading';
import { useT } from '@/i18n';
import { usePrefersReducedMotion } from '@/components/home/three/SceneGuard';

export default function Home() {
  const { tr } = useT();
  const navigate = useNavigate();
  const reduced = usePrefersReducedMotion();

  const [showSplash, setShowSplash] = useState(!reduced);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    if (reduced) {
      setShowSplash(false);
      return;
    }
    const id = setTimeout(() => setShowSplash(false), 950);
    return () => clearTimeout(id);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduced]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const explorePages = [
    { path: '/features', icon: Layers, tag: '77+ Features · AI', titleEn: 'Features & Smart AI', titleNe: 'सुविधाहरू र AI', descEn: 'Passenger, Driver, Admin & AI Journey Scoring.', descNe: 'यात्रु, चालक, प्रशासक र स्मार्ट AI स्कोर।' },
    { path: '/how-it-works', icon: Route, tag: '9 Steps · App', titleEn: 'How It Works', titleNe: 'कसरी काम गर्छ', descEn: 'Step-by-step travel flow & mobile preview.', descNe: 'चरणबद्ध यात्रा प्रक्रिया र मोबाइल एप।' },
    { path: '/operators', icon: Compass, tag: 'Fleet Suite', titleEn: 'For Operators', titleNe: 'अपरेटरका लागि', descEn: 'Live telemetry, driver shifts & revenue reports.', descNe: 'सवारी फ्लीट, चालक र आम्दानी व्यवस्थापन।' },
    { path: '/business', icon: Briefcase, tag: 'Economics', titleEn: 'Business Model', titleNe: 'व्यापार मोडेल', descEn: 'Sustainable transit economics & open API.', descNe: 'दिगो व्यापार मोडेल र विस्तार योजना।' },
    { path: '/contact', icon: Mail, tag: 'Kathmandu', titleEn: 'Contact Us', titleNe: 'सम्पर्क गर्नुहोस्', descEn: 'Partner your fleet or pilot a route in Nepal.', descNe: 'आफ्नो रुट वा फ्लीट जोड्न सम्पर्क गर्नुहोस्।' },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-paper font-sans text-slate-900 dark:bg-navy dark:text-slate-100">
      <div className="film-grain pointer-events-none fixed inset-0 z-0 opacity-45" />
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy text-white"
          >
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-3">
              <img src="/logo.png" alt="Nepal Transit Smart" className="h-20 w-20 rounded-full object-contain shadow-lg" />
              <div className="text-2xl font-black tracking-tight">
                Nepal Transit <span className="text-primary">Smart</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed left-0 top-0 z-[60] h-[3px] w-full bg-transparent">
        <div className="h-full bg-gradient-to-r from-primary to-accent transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
      </div>

      <NavbarSection />

      <main id="main">
        <HeroSection onWatchHowItWorks={() => navigate('/how-it-works')} />
        <LogosMarqueeSection />
        <ProblemSection />
        <SolutionSection />

        {/* Modern Bento Index to Dedicated Pages */}
        <section className="relative z-10 py-8 sm:py-24">
          <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-5xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              badge={tr('Explore Platform', 'प्लेटफर्म अन्वेषण')}
              nepaliSub="थप पृष्ठहरू"
              title={tr('Explore every part of the platform.', 'प्लेटफर्मको हरेक भाग विस्तृत रूपमा हेर्नुहोस्।')}
            />
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6">
              {explorePages.map((p, idx) => {
                const Icon = p.icon;
                const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
                return (
                  <motion.button
                    key={p.path}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    onClick={() => navigate(p.path)}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white/80 p-4 text-left shadow-soft backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift dark:border-white/10 dark:bg-navy-800/80 dark:hover:border-accent/40 sm:rounded-3xl sm:p-7 ${spanClass}`}
                  >
                    <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/5 blur-2xl transition-opacity duration-300 group-hover:bg-primary/15 dark:bg-accent/5 dark:group-hover:bg-accent/15" />
                    <div className="relative flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white dark:bg-primary/20 dark:text-accent dark:group-hover:bg-accent dark:group-hover:text-navy sm:h-11 sm:w-11 sm:rounded-2xl">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <span className="rounded-full border border-black/10 bg-paper/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-navy-900/80 dark:text-slate-300 sm:px-3 sm:py-1 sm:text-[11px]">
                        {String(idx + 1).padStart(2, '0')} · {p.tag}
                      </span>
                    </div>

                    <div className="relative mt-4 sm:mt-6">
                      <h3 className="text-lg font-extrabold text-secondary transition-colors group-hover:text-primary dark:text-white dark:group-hover:text-accent sm:text-2xl">
                        {tr(p.titleEn, p.titleNe)}
                      </h3>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-2 sm:text-sm">
                        {tr(p.descEn, p.descNe)}
                      </p>
                    </div>

                    <div className="relative mt-4 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary dark:text-accent sm:mt-6 sm:gap-2 sm:text-xs">
                      <span>{tr('Explore', 'हेर्नुहोस्')}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5 sm:h-4 sm:w-4" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        <ServingNepalSection />
        <TestimonialsSection />
        <CtaBandSection />
      </main>

      <div className="pb-16 lg:pb-0">
        <FooterSection />
      </div>

      <AnimatePresence>
        {scrollPct > 12 && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-20 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg transition hover:scale-110 lg:bottom-6 lg:right-6"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
