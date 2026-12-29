import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/format';

/** Shared animated section heading with Devanagari subtitle. */
export default function SectionHeader({
  eyebrow,
  title,
  subtitleNe,
  description,
  align = 'center',
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitleNe: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? undefined : { opacity: 0, y: 18 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45 }}
      className={cn(align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl', className)}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-primary dark:bg-primary/20 dark:text-red-300">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-1 text-sm font-bold text-primary dark:text-accent">{subtitleNe}</p>
      {description && (
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          {description}
        </p>
      )}
    </motion.div>
  );
}
