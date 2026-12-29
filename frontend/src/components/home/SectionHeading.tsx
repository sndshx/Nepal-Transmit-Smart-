import { cn } from '@/utils/format';

interface SectionHeadingProps {
  badge?: string;
  title: string;
  nepaliSub: string;
  description?: string;
  align?: 'center' | 'left';
  lightText?: boolean;
}

export default function SectionHeading({
  badge,
  title,
  nepaliSub,
  description,
  align = 'center',
  lightText = false,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-6 max-w-3xl sm:mb-12', align === 'center' ? 'mx-auto text-center' : 'text-left')}>
      <div className={cn('mb-2 flex flex-wrap items-center gap-2 sm:mb-3', align === 'center' && 'justify-center')}>
        {badge && (
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:text-[11px]">
            {badge}
          </span>
        )}
        <span className="text-[11px] font-bold text-secondary dark:text-accent sm:text-xs">
          · {nepaliSub}
        </span>
      </div>
      <h2
        className={cn(
          'text-2xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl',
          lightText ? 'text-white' : 'text-secondary dark:text-white',
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('mt-2.5 text-sm font-medium leading-relaxed sm:mt-4 sm:text-lg', lightText ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300')}>
          {description}
        </p>
      )}
    </div>
  );
}
