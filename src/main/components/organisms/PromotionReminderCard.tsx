import { ArrowRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PromotionItemDto } from '../../features/promotions/promotions.api';
import { Card } from '../atoms/Card';
import { PromotionSignalBadge } from '../molecules/PromotionSignalBadge';

interface PromotionReminderCardProps {
  title: string;
  items: PromotionItemDto[];
  actionLink?: string;
  actionLabel?: string;
  showEmployeeName?: boolean;
}

export function PromotionReminderCard({
  title,
  items,
  actionLink,
  actionLabel,
  showEmployeeName = true,
}: PromotionReminderCardProps) {
  if (items.length === 0) return null;

  return (
    <Card padding="md" className="animate-card-enter border-border/80">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <TrendingUp className="h-4 w-4" />
          </div>
          <h3 className="font-display text-sm font-bold text-neutral sm:text-base">{title}</h3>
        </div>
        {actionLink && actionLabel ? (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const borderAccent =
            item.signal === 'red'
              ? 'border-l-4 border-l-red-500'
              : item.signal === 'yellow'
                ? 'border-l-4 border-l-amber-500'
                : 'border-l-4 border-l-emerald-500';
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between gap-2 rounded-xl border border-border/70 bg-surface/40 p-3 sm:flex-row sm:items-center ${borderAccent}`}
            >
              <div className="min-w-0 space-y-0.5">
                {showEmployeeName ? (
                  <p className="truncate text-sm font-semibold text-neutral">
                    {item.employeeName}{' '}
                    <span className="text-xs font-normal text-neutral/60">
                      ({item.employeeNumber})
                    </span>
                  </p>
                ) : null}
                <p className="text-xs text-neutral/80">
                  {item.fromPositionName} →{' '}
                  <span className="font-semibold text-neutral">{item.toPositionName}</span>
                </p>
                <p className="text-[11px] text-neutral/60 tabular-nums">
                  Target: {item.targetDate} •{' '}
                  {item.mode === 'auto'
                    ? `Otomatis (${item.intervalMonths ?? 12} bln)`
                    : 'Manual'}
                </p>
              </div>
              <div className="shrink-0">
                <PromotionSignalBadge
                  signal={item.signal}
                  daysRemaining={item.daysRemaining}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
