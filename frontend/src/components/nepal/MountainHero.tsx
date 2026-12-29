import { useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const STARS = [
  { x: 6, y: 10, d: '0s', s: 2 },
  { x: 14, y: 22, d: '0.7s', s: 1.5 },
  { x: 23, y: 12, d: '1.4s', s: 2.5 },
  { x: 31, y: 26, d: '0.3s', s: 1.5 },
  { x: 40, y: 8, d: '1.8s', s: 2 },
  { x: 49, y: 19, d: '0.9s', s: 2 },
  { x: 58, y: 11, d: '2.1s', s: 1.5 },
  { x: 66, y: 25, d: '0.5s', s: 2.5 },
  { x: 74, y: 9, d: '1.2s', s: 1.8 },
  { x: 83, y: 21, d: '1.9s', s: 2 },
  { x: 91, y: 13, d: '0.4s', s: 2.2 },
  { x: 19, y: 34, d: '1.5s', s: 1.5 },
  { x: 62, y: 33, d: '2.4s', s: 1.8 },
  { x: 88, y: 35, d: '1.1s', s: 1.5 },
];

/** Layered parallax Himalayan mountain hero backdrop (sunrise in light mode, starry night in dark mode). */
export default function MountainHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  const yFar = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 48]);
  const yMid = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 84]);
  const yNear = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const ySun = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 60]);

  const mx = reduced ? 0 : mouse.x;
  const my = reduced ? 0 : mouse.y;

  return (
    <section
      ref={ref}
      onMouseMove={(e) => {
        if (reduced) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
        setMouse({ x, y });
      }}
      className="relative overflow-hidden bg-gradient-to-b from-amber-100/90 via-orange-50/80 to-paper dark:from-navy dark:via-navy-800 dark:to-navy"
    >
      {/* Light mode sunrise glow + sun */}
      <motion.div
        aria-hidden="true"
        style={{ y: ySun, x: mx * 0.4 }}
        className="pointer-events-none absolute right-[12%] top-10 h-32 w-32 rounded-full bg-gradient-to-br from-amber-300 via-accent to-orange-400 opacity-85 blur-[1px] shadow-[0_0_80px_rgba(244,163,0,0.65)] dark:hidden sm:h-40 sm:w-40"
      />

      {/* Dark mode night stars + moon */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden dark:block">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-white"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: st.s * 2,
              height: st.s * 2,
              animationDelay: st.d,
            }}
          />
        ))}
        <motion.div
          style={{ y: ySun, x: mx * 0.4 }}
          className="absolute right-[12%] top-10 h-24 w-24 rounded-full bg-gradient-to-br from-slate-100 to-amber-100/80 shadow-[0_0_55px_rgba(255,248,240,0.35)] sm:h-28 sm:w-28"
        >
          <div className="absolute right-3 top-3 h-4 w-4 rounded-full bg-slate-300/40" />
          <div className="absolute bottom-6 left-5 h-6 w-6 rounded-full bg-slate-300/30" />
        </motion.div>
      </div>

      {/* Layered Himalayan silhouettes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-72">
        {/* Layer 1: Far snow-capped peaks */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          style={{ y: yFar, x: mx * 0.35 }}
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 240 L120 145 L210 190 L350 92 L470 175 L610 70 L740 165 L890 62 L1030 160 L1180 88 L1310 168 L1440 112 L1440 320 L0 320 Z"
            className="fill-secondary/15 dark:fill-navy-700/70"
          />
          {/* Snow caps */}
          <path
            d="M350 92 L392 122 L365 126 L345 112 L318 128 Z M610 70 L656 108 L624 112 L605 98 L572 114 Z M890 62 L942 104 L905 110 L884 95 L848 110 Z M1180 88 L1220 120 L1190 122 L1172 110 L1145 124 Z"
            className="fill-white/75 dark:fill-slate-200/20"
          />
        </motion.svg>

        {/* Layer 2: Mid-range Mahabharat hills */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          style={{ y: yMid, x: mx * 0.65 + my * 0.2 }}
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 260 L150 182 L290 225 L450 154 L620 218 L790 146 L960 215 L1120 156 L1280 210 L1440 168 L1440 320 L0 320 Z"
            className="fill-secondary/25 dark:fill-navy-700/90"
          />
        </motion.svg>

        {/* Layer 3: Near foothills */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          style={{ y: yNear, x: mx * 1.0 }}
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 285 Q180 220 360 262 T720 245 T1080 258 T1440 232 L1440 320 L0 320 Z"
            className="fill-primary/10 dark:fill-navy-800/95"
          />
        </motion.svg>

        {/* Layer 4: Foreground valley floor */}
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-16 w-full">
          <path d="M0 72 Q360 24 720 64 T1440 48 L1440 120 L0 120 Z" className="fill-paper dark:fill-navy" />
        </svg>
      </div>

      {/* Foreground content */}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
