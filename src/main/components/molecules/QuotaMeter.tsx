import { AlertTriangle, Gauge, Infinity as InfinityIcon } from 'lucide-react';
import { useI18n } from '../../config/i18n/context';
import type { UserQuotaInfo } from '../../features/auth/auth.schema';
import { Badge } from '../atoms';

interface QuotaMeterProps {
  quotaInfo: UserQuotaInfo;
  variant?: 'banner' | 'compact';
  title?: string;
  hint?: string;
  hideHint?: boolean;
  hideUnlimitedLabel?: boolean;
  fullMessage?: string;
  exceededMessage?: string;
  className?: string;
}

export function QuotaMeter({
  quotaInfo,
  variant = 'banner',
  title,
  hint,
  hideHint = false,
  hideUnlimitedLabel = false,
  fullMessage,
  exceededMessage,
  className = '',
}: QuotaMeterProps) {
  const { t } = useI18n();
  const { limit, used, remaining, isExceeded } = quotaInfo;
  const resolvedTitle = title ?? t.users.quotaTitle;
  const resolvedHint = hint ?? t.users.quotaActiveOnlyHint;
  const resolvedFull = fullMessage ?? t.users.quotaFull;
  const resolvedExceeded = exceededMessage ?? t.users.quotaExceeded;

  const isUnlimited = limit === null;
  const ratio = !isUnlimited && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : limit === 0 && used > 0 ? 100 : limit === 0 ? 100 : 0;
  const isWarning = !isUnlimited && !isExceeded && ratio >= 80;

  const containerTone = isExceeded
    ? 'border-danger/30 bg-danger/5'
    : isWarning
      ? 'border-secondary/35 bg-secondary/5'
      : 'border-border bg-card';

  const barColor = isExceeded ? 'bg-danger' : isWarning ? 'bg-secondary' : 'bg-primary';
  const badgeVariant = isExceeded ? 'secondary' : isWarning ? 'secondary' : 'tertiary';

  return (
    <div
      className={`rounded-2xl border ${variant === 'compact' ? 'p-3.5' : 'p-4 sm:p-5'} ${containerTone} ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              isExceeded
                ? 'bg-danger/10 text-danger'
                : isWarning
                  ? 'bg-secondary/15 text-secondary'
                  : 'bg-primary/10 text-primary'
            }`}
          >
            {isExceeded ? (
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            ) : isUnlimited ? (
              <InfinityIcon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Gauge className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-neutral">{resolvedTitle}</p>
            {variant === 'banner' && !hideHint && resolvedHint ? (
              <p className="text-xs text-neutral/60">{resolvedHint}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnlimited ? (
            <Badge variant="tertiary" className="tabular-nums">
              {hideUnlimitedLabel
                ? t.users.quotaActiveCount.replace('{used}', String(used))
                : `${t.users.quotaActiveCount.replace('{used}', String(used))} · ${t.users.quotaUnlimited}`}
            </Badge>
          ) : (
            <>
              <span className="text-sm font-semibold text-neutral tabular-nums">
                {t.users.quotaUsedOfMax
                  .replace('{used}', String(used))
                  .replace('{max}', String(limit))}
              </span>
              <Badge
                variant={badgeVariant}
                className={`tabular-nums ${isExceeded ? '!bg-danger/10 !text-danger !border-danger/25' : ''}`}
              >
                {t.users.quotaRemaining.replace('{count}', String(remaining ?? 0))}
              </Badge>
            </>
          )}
        </div>
      </div>

      {!isUnlimited ? (
        <div className="mt-3 space-y-2">
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-surface"
            role="progressbar"
            aria-label={resolvedTitle}
            aria-valuenow={used}
            aria-valuemin={0}
            aria-valuemax={limit}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none ${barColor}`}
              style={{ width: `${ratio}%` }}
            />
          </div>

          {isExceeded ? (
            <p className="text-xs font-medium text-danger">
              {used > limit
                ? resolvedExceeded
                    .replace('{used}', String(used))
                    .replace('{max}', String(limit))
                : resolvedFull
                    .replace('{used}', String(used))
                    .replace('{max}', String(limit))}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
