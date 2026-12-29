import { type ReactNode, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import NavbarSection from './NavbarSection';
import FooterSection from './FooterSection';
import { usePrefersReducedMotion } from './three/SceneGuard';

gsap.registerPlugin(ScrollTrigger);

interface PublicPageShellProps {
  children: ReactNode;
  showFooter?: boolean;
}

export default function PublicPageShell({ children, showFooter = true }: PublicPageShellProps) {
  const reduced = usePrefersReducedMotion();
  const [scrollPct, setScrollPct] = useState(0);
  const [cursor, setCursor] = useState({ x: -200, y: -200 });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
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

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: MouseEvent) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-paper font-sans text-slate-900 dark:bg-navy dark:text-slate-100">
      <div className="fixed left-0 top-0 z-[60] h-[3px] w-full bg-transparent">
        <div className="h-full bg-gradient-to-r from-primary to-accent transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
      </div>

      {!reduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[5] hidden h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl lg:block"
          style={{
            left: cursor.x,
            top: cursor.y,
            background: 'radial-gradient(circle, rgba(220,20,60,0.45), rgba(244,163,0,0.18), transparent 70%)',
          }}
        />
      )}

      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-[2] opacity-40" />

      <NavbarSection />

      <main id="main">{children}</main>

      {showFooter && (
        <div className="pb-16 lg:pb-0">
          <FooterSection />
        </div>
      )}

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
