import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export function Input({
  hasError = false,
  leftIcon,
  rightElement,
  className = '',
  ...rest
}: InputProps) {
  const borderClasses = hasError
    ? 'border-danger focus:border-danger focus:ring-danger/15'
    : 'border-border hover:border-primary/40 focus:border-primary focus:ring-primary/15';

  return (
    <div className="relative flex items-center">
      {leftIcon ? (
        <span className="pointer-events-none absolute left-3.5 z-10 flex items-center text-neutral/45">
          {leftIcon}
        </span>
      ) : null}
      <input
        className={`h-11 w-full rounded-xl border bg-white text-sm text-neutral placeholder:text-neutral/40 transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface/60 ${
          leftIcon ? 'pl-10' : 'pl-3.5'
        } ${rightElement ? 'pr-11' : 'pr-3.5'} ${borderClasses} ${className}`}
        {...rest}
      />
      {rightElement ? (
        <span className="absolute right-2 z-10 flex items-center">{rightElement}</span>
      ) : null}
    </div>
  );
}
