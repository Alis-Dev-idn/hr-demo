import { Layers } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyWorkspaceCardProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function EmptyWorkspaceCard({ title, description, icon }: EmptyWorkspaceCardProps) {
  return (
    <section className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/65 p-8 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        {icon ?? <Layers className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h2 className="font-display text-lg font-bold text-neutral">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-neutral/65">{description}</p>
    </section>
  );
}
