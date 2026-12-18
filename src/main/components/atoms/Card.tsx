import type { ReactNode } from 'react';

type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
  children: ReactNode;
  withAccentStrip?: boolean;
  padding?: CardPadding;
  className?: string;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  children,
  withAccentStrip = false,
  padding = 'none',
  className = '',
}: CardProps) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border bg-card shadow-sm ${PADDING_CLASSES[padding]} ${className}`}
    >
      {withAccentStrip ? (
        <div
          className="h-1.5 w-full bg-gradient-to-r from-primary via-tertiary to-secondary"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </div>
  );
}
