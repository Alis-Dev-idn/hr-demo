import type { ReactNode } from 'react';
import { BrandLogo } from '../atoms/BrandLogo';
import { Card } from '../atoms/Card';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Card
      withAccentStrip
      className="animate-card-enter w-full max-w-[420px] shadow-xl shadow-neutral/5"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-6 text-center">
          <BrandLogo size="lg" className="mb-4 justify-center" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral">{title}</h1>
          <p className="mt-1.5 text-sm text-neutral/65">{subtitle}</p>
        </div>
        {children}
      </div>
    </Card>
  );
}
