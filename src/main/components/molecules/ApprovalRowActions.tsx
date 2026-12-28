import { Check, Eye, Trash2, X } from 'lucide-react';
import { Badge } from '../atoms';
import { ActionMenu, type ActionMenuItem } from './ActionMenu';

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
  onDetail,
  onApprove,
  onReject,
  onDelete,
}: Readonly<ApprovalRowActionsProps>) {
  const items: ActionMenuItem[] = [
    {
      key: 'detail',
      label: detailLabel,
      icon: <Eye className="h-4 w-4" aria-hidden="true" />,
      onClick: () => onDetail?.(),
      hidden: !onDetail,
    },
    {
      key: 'approve',
      label: approveLabel,
      icon: <Check className="h-4 w-4 text-primary" aria-hidden="true" />,
      onClick: onApprove,
      hidden: !canReview,
    },
    {
      key: 'reject',
      label: rejectLabel,
      icon: <X className="h-4 w-4" aria-hidden="true" />,
      variant: 'danger',
      onClick: onReject,
      hidden: !canReview,
    },
    {
      key: 'delete',
      label: deleteLabel,
      icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
      variant: 'danger',
      onClick: onDelete,
      hidden: !canDelete,
    },
  ];

  return <ActionMenu items={items} />;
}
