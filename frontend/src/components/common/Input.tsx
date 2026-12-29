import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/format';

interface FieldProps { label?: string; error?: string; hint?: string; icon?: ReactNode }

export const Field = ({ label, error, hint, id, children }: { label?: string; error?: string; hint?: string; id: string; children: ReactNode }) => (
  <div className="w-full">
    {label && <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>}
    {children}
    {error ? <p role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}
  </div>
);

const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldProps>(({ label, error, hint, icon, className, id, name, ...rest }, ref) => {
  const fid = id ?? name ?? label ?? 'input';
  return (
    <Field label={label} error={error} hint={hint} id={fid}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        <input ref={ref} id={fid} name={name} aria-invalid={!!error} className={cn('input-base', !!icon && 'pl-10', error && 'border-danger focus:border-danger focus:ring-danger/30', className)} {...rest} />
      </div>
    </Field>
  );
});
Input.displayName = 'Input';
export default Input;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps>(({ label, error, hint, className, id, name, ...rest }, ref) => {
  const fid = id ?? name ?? label ?? 'textarea';
  return (
    <Field label={label} error={error} hint={hint} id={fid}>
      <textarea ref={ref} id={fid} name={name} rows={4} aria-invalid={!!error} className={cn('input-base resize-y', error && 'border-danger', className)} {...rest} />
    </Field>
  );
});
Textarea.displayName = 'Textarea';

