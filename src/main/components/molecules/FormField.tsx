import type { ReactNode } from 'react';
import { InfoTooltip } from './InfoTooltip';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  rightLabelSlot?: ReactNode;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  rightLabelSlot,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <label htmlFor={id} className="block text-sm font-medium text-neutral">
            {label}
            {required ? <span className="ml-0.5 text-danger">*</span> : null}
          </label>
          {hint ? <InfoTooltip content={hint} /> : null}
        </div>
        {rightLabelSlot}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
