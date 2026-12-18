import type { ReactNode } from 'react';

type BadgeVariant = 'primary' | 'secondary' | 'tertiary' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  primary: 'bg-primary/10 text-primary border-primary/20',
  secondary: 'bg-secondary/12 text-secondary border-secondary/25',
  tertiary: 'bg-tertiary/12 text-primary border-tertiary/30',
  neutral: 'bg-surface text-neutral/80 border-border',
};

export function Badge({ children, variant = 'primary', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
