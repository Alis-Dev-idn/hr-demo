import { Check, Eye, Trash2, X } from 'lucide-react';
import { Badge, Button } from '../atoms';

export function ApprovalStatusBadge({
  status,
  approvedLabel,
  rejectedLabel,
  pendingLabel,
}: Readonly<{
  status: string;
  approvedLabel: string;
  rejectedLabel: string;
  pendingLabel: string;
}>) {
  if (status === 'approved') return <Badge variant="tertiary">{approvedLabel}</Badge>;
  if (status === 'rejected') {
    return (
      <Badge variant="secondary" className="!bg-danger/10 !text-danger !border-danger/25">
        {rejectedLabel}
      </Badge>
    );
  }
  return <Badge variant="secondary">{pendingLabel}</Badge>;
}

interface ApprovalRowActionsProps {
  canReview: boolean;
  canDelete: boolean;
  approveLabel: string;
  rejectLabel: string;
  deleteLabel: string;
  detailLabel?: string;
  iconOnly?: boolean;
  onDetail?: () => void;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
}

export function ApprovalRowActions({
  canReview,
  canDelete,
  approveLabel,
  rejectLabel,
  deleteLabel,
  detailLabel = 'Detail & Riwayat Approval',
  iconOnly = false,
  onDetail,
  onApprove,
  onReject,
  onDelete,
}: Readonly<ApprovalRowActionsProps>) {
  return (
    <div className="inline-flex items-center gap-1">
      {onDetail ? (
        <Button
          variant="ghost"
          size={iconOnly ? 'sm' : undefined}
          onClick={onDetail}
          aria-label={detailLabel}
          title={detailLabel}
          className={iconOnly ? undefined : 'h-9 w-9 p-0 text-neutral/70 hover:bg-surface'}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : null}
      {canReview ? (
        <>
          <Button
            variant="ghost"
            size={iconOnly ? 'sm' : undefined}
            onClick={onApprove}
            aria-label={approveLabel}
            className={iconOnly ? undefined : 'h-9 px-2.5 text-xs text-primary hover:bg-primary/10'}
          >
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
            {iconOnly ? null : <span>{approveLabel}</span>}
          </Button>
          <Button
            variant="ghost"
            size={iconOnly ? 'sm' : undefined}
            onClick={onReject}
            aria-label={rejectLabel}
            className={iconOnly ? undefined : 'h-9 px-2.5 text-xs text-danger hover:bg-danger/10'}
          >
            <X className="h-4 w-4 text-danger" aria-hidden="true" />
            {iconOnly ? null : <span>{rejectLabel}</span>}
          </Button>
        </>
      ) : null}
      {canDelete ? (
        <Button
          variant="ghost"
          size={iconOnly ? 'sm' : undefined}
          onClick={onDelete}
          aria-label={deleteLabel}
          className={iconOnly ? undefined : 'h-9 w-9 p-0 text-danger hover:bg-danger/10'}
        >
          <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
