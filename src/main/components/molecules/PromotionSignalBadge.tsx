import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { useI18n } from '../../config/i18n/context';
import type { PromotionSignal } from '../../features/promotions/promotions.api';

interface PromotionSignalBadgeProps {
  signal: PromotionSignal;
  daysRemaining?: number;
  showCountdown?: boolean;
}

export function formatDaysCountdown(daysRemaining: number): string {
  if (daysRemaining === 0) return 'Hari Ini';
  if (daysRemaining < 0) return `Lewat ${Math.abs(daysRemaining)} hr`;
  return `H-${daysRemaining}`;
}

export function PromotionSignalBadge({
  signal,
  daysRemaining,
  showCountdown = true,
}: PromotionSignalBadgeProps) {
  const { t } = useI18n();

  const config =
    signal === 'red'
      ? {
          label: t.promotions.signalRed,
          icon: AlertTriangle,
          classes: 'border-red-200 bg-red-50 text-red-800',
          dotClass: 'bg-red-600 animate-pulse motion-reduce:animate-none',
        }
      : signal === 'yellow'
        ? {
            label: t.promotions.signalYellow,
            icon: Clock,
            classes: 'border-amber-200 bg-amber-50 text-amber-800',
            dotClass: 'bg-amber-500',
          }
        : {
            label: t.promotions.signalGreen,
            icon: CheckCircle2,
            classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
            dotClass: 'bg-emerald-600',
          };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.classes}`}
    >
      <span className={`h-2 w-2 rounded-full ${config.dotClass}`} aria-hidden="true" />
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{config.label}</span>
      {showCountdown && typeof daysRemaining === 'number' ? (
        <span className="ml-0.5 rounded-full bg-white/75 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
          {formatDaysCountdown(daysRemaining)}
        </span>
      ) : null}
    </span>
  );
}
