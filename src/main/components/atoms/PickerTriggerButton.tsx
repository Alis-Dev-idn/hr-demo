import { X } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';

interface PickerTriggerButtonProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  id?: string;
  disabled: boolean;
  ariaLabel?: string;
  isOpen: boolean;
  hasError: boolean;
  icon: ReactNode;
  displayValue: string;
  placeholder: string;
  isClearable: boolean;
  hasValue: boolean;
  clearAriaLabel: string;
  onToggle: () => void;
  onClear: () => void;
}

export function PickerTriggerButton({
  triggerRef,
  id,
  disabled,
  ariaLabel,
  isOpen,
  hasError,
  icon,
  displayValue,
  placeholder,
  isClearable,
  hasValue,
  clearAriaLabel,
  onToggle,
  onClear,
}: Readonly<PickerTriggerButtonProps>) {
  const borderClasses = hasError
    ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/15'
    : 'border-border hover:border-primary/40 focus-visible:border-primary focus-visible:ring-primary/15';

  return (
    <button
      ref={triggerRef}
      id={id}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={onToggle}
      className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-surface/60 ${borderClasses}`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon}
        <span className={`truncate tabular-nums ${hasValue ? 'text-neutral' : 'text-neutral/40'}`}>
          {displayValue || placeholder}
        </span>
      </span>
      {isClearable && hasValue && !disabled ? (
        <span
          role="button"
          tabIndex={0}
          aria-label={clearAriaLabel}
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              onClear();
            }
          }}
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-neutral/45 transition-colors hover:bg-surface hover:text-neutral"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
}
