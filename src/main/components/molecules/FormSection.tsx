import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { SPRING_SNAPPY } from '../../lib/motion';

interface FormSectionProps {
  title: string;
  icon?: ReactNode;
  badge?: ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormSection({
  title,
  icon,
  badge,
  collapsible = true,
  defaultOpen = true,
  className = '',
  children,
}: Readonly<FormSectionProps>) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`overflow-hidden rounded-2xl border border-border bg-surface/25 ${className}`}>
      {collapsible ? (
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex w-full items-center justify-between gap-3 bg-surface/55 px-4 py-3 text-left transition-colors hover:bg-surface/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
        >
          <div className="flex min-w-0 items-center gap-2">
            {icon ? <span className="shrink-0 text-primary" aria-hidden="true">{icon}</span> : null}
            <h3 className="truncate font-display text-sm font-bold text-neutral">{title}</h3>
            {badge ? <span className="shrink-0">{badge}</span> : null}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-neutral/60 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      ) : (
        <div className="flex items-center justify-between gap-3 border-b border-border/75 bg-surface/55 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {icon ? <span className="shrink-0 text-primary" aria-hidden="true">{icon}</span> : null}
            <h3 className="truncate font-display text-sm font-bold text-neutral">{title}</h3>
            {badge ? <span className="shrink-0">{badge}</span> : null}
          </div>
        </div>
      )}

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={SPRING_SNAPPY}
            className="overflow-hidden"
          >
            <div className="space-y-4 p-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
