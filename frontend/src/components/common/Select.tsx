import { forwardRef, type SelectHTMLAttributes } from 'react';
import { Field } from './Input';
import { cn } from '@/utils/format';

export interface Option { value: string; label: string }
interface Props extends SelectHTMLAttributes<HTMLSelectElement> { label?: string; error?: string; hint?: string; options: Option[]; placeholder?: string }

const Select = forwardRef<HTMLSelectElement, Props>(({ label, error, hint, options, placeholder, className, id, name, ...rest }, ref) => {
  const fid = id ?? name ?? label ?? 'select';
  return (
    <Field label={label} error={error} hint={hint} id={fid}>
      <select ref={ref} id={fid} name={name} aria-invalid={!!error} className={cn('input-base appearance-none bg-no-repeat pr-9', error && 'border-danger', className)} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
});
Select.displayName = 'Select';
export default Select;
