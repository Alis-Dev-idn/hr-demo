import { AlertTriangle, HelpCircle, LogOut } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../config/i18n/context';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';

type ConfirmVariant = 'danger' | 'primary' | 'secondary';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
  icon?: ReactNode;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

const ICON_STYLES: Record<ConfirmVariant, { bg: string; defaultIcon: ReactNode }> = {
  danger: {
    bg: 'bg-danger/10 text-danger',
    defaultIcon: <AlertTriangle className="h-6 w-6" aria-hidden="true" />,
  },
  primary: {
    bg: 'bg-primary/10 text-primary',
    defaultIcon: <HelpCircle className="h-6 w-6" aria-hidden="true" />,
  },
  secondary: {
    bg: 'bg-secondary/12 text-secondary',
    defaultIcon: <LogOut className="h-6 w-6" aria-hidden="true" />,
  },
};

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'primary',
  icon,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useI18n();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const style = ICON_STYLES[variant];

  const dialogContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div
        className="fixed inset-0 bg-neutral/45 backdrop-blur-[2px] transition-opacity duration-200"
        onClick={() => {
          if (!isLoading) onCancel();
        }}
        aria-hidden="true"
      />

      <Card
        withAccentStrip
        className="animate-dialog-enter relative z-10 w-full max-w-md shadow-2xl shadow-neutral/15"
      >
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.bg}`}
            >
              {icon ?? style.defaultIcon}
            </div>
            <div className="space-y-1.5">
              <h3 id="confirm-dialog-title" className="font-display text-lg font-bold text-neutral">
                {title}
              </h3>
              <p id="confirm-dialog-desc" className="text-sm leading-relaxed text-neutral/70">
                {description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={onCancel} disabled={isLoading}>
              {cancelLabel ?? t.common.cancel}
            </Button>
            <Button
              variant={variant}
              onClick={onConfirm}
              isLoading={isLoading}
              loadingText={t.common.loading}
            >
              {confirmLabel ?? t.common.confirm}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );

  return createPortal(dialogContent, document.body);
}
