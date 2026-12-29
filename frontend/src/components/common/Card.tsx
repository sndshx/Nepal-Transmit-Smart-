import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/format';

interface CardProps extends HTMLAttributes<HTMLDivElement> { padded?: boolean; hover?: boolean; title?: string; action?: ReactNode }
export default function Card({ padded = true, hover, title, action, className, children, ...rest }: CardProps) {
  return (
    <div className={cn('card', padded && 'p-5', hover && 'transition hover:-translate-y-0.5 hover:shadow-lift', className)} {...rest}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
