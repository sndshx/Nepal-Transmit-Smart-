import { type ReactNode, useRef, useState } from 'react';
import { cn } from '@/utils/format';
import { usePrefersReducedMotion } from './three/SceneGuard';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
}

export default function TiltCard({ children, className = '', glowColor = 'rgba(220,20,60,0.26)' }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [style, setStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const isTouch = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || isTouch || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 16;
    const rx = (0.5 - py) * 16;
    setStyle({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const onLeave = () => setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: style.active
          ? `perspective(1000px) rotateX(${style.rx}deg) rotateY(${style.ry}deg) translateY(-6px) scale(1.015)`
          : 'perspective(1000px) rotateX(2deg) rotateY(0deg) translateY(0px) scale(1)',
        transformStyle: 'preserve-3d',
        transition: style.active ? 'transform 90ms ease-out' : 'transform 420ms cubic-bezier(0.22,1,0.36,1)',
      }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border border-b-[6px] border-black/10 border-b-slate-300/90 bg-gradient-to-b from-white via-white/95 to-slate-50/90 p-6 shadow-[0_18px_38px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-shadow hover:shadow-[0_28px_55px_-16px_rgba(220,20,60,0.25),inset_0_1px_0_rgba(255,255,255,1)] dark:border-white/15 dark:border-b-slate-950 dark:from-navy-800/95 dark:via-navy-800/90 dark:to-navy-900/95 dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]',
        className,
      )}
    >
      {/* Top 3D Specular Rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/30"
      />
      {/* Dynamic Cursor Glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: style.active ? 1 : 0,
          background: `radial-gradient(300px circle at ${style.gx}% ${style.gy}%, ${glowColor}, transparent 70%)`,
        }}
      />
      <div style={{ transform: 'translateZ(26px)', transformStyle: 'preserve-3d' }} className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}
