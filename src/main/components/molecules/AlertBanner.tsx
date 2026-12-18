import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { ReactNode } from 'react';

type AlertVariant = 'error' | 'success' | 'info';

interface AlertBannerProps {
  variant: AlertVariant;
  title?: string;
  message: ReactNode;
  action?: ReactNode;
  className?: string;
}

const STYLE_MAP: Record<AlertVariant, { container: string; icon: ReactNode }> = {
  error: {
    container: 'border-danger/25 bg-danger/8 text-danger',
    icon: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  success: {
    container: 'border-tertiary/35 bg-tertiary/10 text-primary',
    icon: <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tertiary" aria-hidden="true" />,
  },
  info: {
    container: 'border-primary/25 bg-primary/8 text-primary',
    icon: <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
  },
};

export function AlertBanner({
  variant,
  title,
  message,
  action,
  className = '',
}: AlertBannerProps) {
  const { container, icon } = STYLE_MAP[variant];

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm transition-opacity duration-150 ${container} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {icon}
        <div className="space-y-0.5">
          {title ? <p className="font-semibold">{title}</p> : null}
          <p className="leading-relaxed">{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
