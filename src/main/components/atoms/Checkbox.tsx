import { Check, Minus } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  indeterminate?: boolean;
}

export function Checkbox({
  label,
  checked = false,
  indeterminate = false,
  disabled = false,
  className = '',
  id,
  ...rest
}: CheckboxProps) {
  const isActive = checked || indeterminate;

  return (
    <label
      htmlFor={id}
      className={`inline-flex select-none items-center gap-2.5 ${
        disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
      } ${className}`}
    >
      <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-150 ease-out peer-focus-visible:ring-2 peer-focus-visible:ring-primary/35 peer-active:scale-95 motion-reduce:transition-none ${
            isActive
              ? 'border-primary bg-primary text-white shadow-xs'
              : 'border-border bg-white text-transparent hover:border-primary/50'
          }`}
        >
          {indeterminate ? (
            <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
          ) : (
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          )}
        </span>
      </span>
      {label ? <span className="text-sm text-neutral">{label}</span> : null}
    </label>
  );
}
