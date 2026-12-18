import { XCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../atoms';
import { FormField } from './FormField';
import { Modal } from '../organisms';
import { useI18n } from '../../config/i18n/context';

interface RejectReasonModalProps {
  isOpen: boolean;
  targetLabel?: string;
  isSubmitting?: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void | Promise<void>;
}

export function RejectReasonModal({
  isOpen,
  targetLabel,
  isSubmitting = false,
  onCancel,
  onConfirm,
}: RejectReasonModalProps) {
  const { t } = useI18n();
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = reason.trim();
    await onConfirm(trimmed ? trimmed : undefined);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={t.attendance.rejectConfirmTitle}
      subtitle={targetLabel}
      size="sm"
      onClose={isSubmitting ? () => {} : onCancel}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 p-3 text-xs text-danger">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{t.attendance.rejectConfirmDesc}</p>
        </div>

        <FormField
          id="reject-reason-input"
          label={t.attendance.rejectReasonLabel}
        >
          <textarea
            id="reject-reason-input"
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t.attendance.rejectReasonPlaceholder}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-neutral transition-colors placeholder:text-neutral/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-surface/60"
          />
        </FormField>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            {t.common.cancel}
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={isSubmitting}
            loadingText={t.common.saving}
          >
            {t.attendance.confirmRejectBtn}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
