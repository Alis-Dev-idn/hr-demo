import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'danger-ghost';
type ButtonSize = 'md' | 'sm' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  children: ReactNode;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-11 px-4 text-sm',
  sm: 'h-9 px-3 text-xs',
  icon: 'h-9 w-9 p-0 text-sm',
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/35 shadow-sm shadow-primary/20',
  secondary:
    'bg-secondary text-white hover:bg-secondary/90 focus-visible:ring-secondary/35 shadow-sm',
  danger:
    'bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger/35 shadow-sm shadow-danger/20',
  ghost:
    'bg-transparent text-neutral hover:bg-surface focus-visible:ring-primary/25 border border-border',
  'danger-ghost':
    'bg-transparent text-danger hover:bg-danger/8 focus-visible:ring-danger/25 border border-transparent hover:border-danger/20',
};

export function Button({
  variant = 'primary',
  size,
  isLoading = false,
  loadingText,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  title,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || isLoading;
  const hasCustomHeight = /\bh-(?:\d+|\[[^\]]+\]|auto|full|fit|min|max)\b/.test(className);
  const hasCustomPaddingX = /\b(?:p|px)-(?:\d+(?:\.\d+)?|\[[^\]]+\])\b/.test(className);
  const resolvedTitle = title ?? rest['aria-label'];

  const sizeClass = size
    ? SIZE_CLASSES[size]
    : `${hasCustomHeight ? '' : 'h-11'} ${hasCustomPaddingX ? '' : 'px-4'} text-sm`.trim();

  return (
    <button
      type={type}
      disabled={isDisabled}
      title={resolvedTitle}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:shrink-0 ${sizeClass} ${VARIANT_CLASSES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <>
          <Spinner size="sm" />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
