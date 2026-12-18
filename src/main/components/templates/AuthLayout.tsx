import type { ReactNode } from 'react';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-surface">
      {/* Subtle organic radial accents */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-tertiary/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-secondary/10 blur-3xl"
        aria-hidden="true"
      />

      <header className="relative z-10 flex h-16 items-center justify-end px-4 sm:px-8">
        <LanguageSwitcher />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-2">
        {children}
      </main>
    </div>
  );
}
