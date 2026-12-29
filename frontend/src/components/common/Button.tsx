import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/format';

type Variant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; size?: Size; loading?: boolean; full?: boolean }

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-600 shadow-soft',
  secondary: 'bg-secondary text-white hover:bg-secondary-600 shadow-soft',
  accent: 'bg-accent text-slate-900 hover:bg-accent-600 shadow-soft',
  outline: 'border border-slate-300 bg-transparent text-slate-700 hover:bg-slate-100 dark:border-white/20 dark:text-slate-100 dark:hover:bg-white/10',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10',
  danger: 'bg-danger text-white hover:bg-red-700 shadow-soft',
  success: 'bg-success text-white hover:bg-green-700 shadow-soft',
};
const sizes: Record<Size, string> = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3.5 text-base' };

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ variant = 'primary', size = 'md', loading, full, className, children, disabled, type = 'button', ...rest }, ref) => (
  <button ref={ref} type={type} disabled={disabled || loading} className={cn('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50', variants[variant], sizes[size], full && 'w-full', className)} {...rest}>
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
    {children}
  </button>
));
Button.displayName = 'Button';
export default Button;
