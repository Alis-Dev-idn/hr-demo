import { CheckCircle2, Clock, History, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ApprovalChainStepDto } from '../../features/attendance/attendance.schema';
import { Badge } from '../atoms';
import { Modal } from './Modal';

export interface ApprovalHistoryDetailItem {
  label: string;
  value: ReactNode;
}

export interface ApprovalHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  status: 'pending' | 'approved' | 'rejected' | string;
  detailItems: ApprovalHistoryDetailItem[];
  approvalChain?: ApprovalChainStepDto[];
  reviewedBy?: string | null;
  reviewedAt?: number | null;
  reviewNotes?: string | null;
  createdAt?: number | null;
}

function formatDateTime(ts?: number | null): string | null {
  if (!ts) return null;
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return null;
  }
}

function StepStatusBadge({ status }: Readonly<{ status: string }>) {
  if (status === 'approved') {
    return (
      <Badge variant="primary" className="shrink-0 text-[11px]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Disetujui</span>
      </Badge>
    );
  }
  if (status === 'rejected') {
    return (
      <Badge
        variant="secondary"
        className="shrink-0 !border-danger/25 !bg-danger/10 text-[11px] !text-danger"
      >
        <XCircle className="h-3 w-3" aria-hidden="true" />
        <span>Ditolak</span>
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" className="shrink-0 text-[11px]">
      <Clock className="h-3 w-3" aria-hidden="true" />
      <span>Menunggu</span>
    </Badge>
  );
}

export function ApprovalHistoryModal({
  isOpen,
  onClose,
  title,
  subtitle,
  status,
  detailItems,
  approvalChain = [],
  reviewedBy,
  reviewedAt,
  reviewNotes,
  createdAt,
}: Readonly<ApprovalHistoryModalProps>) {
  const stepCounts = new Map<number, number>();
  for (const step of approvalChain) {
    stepCounts.set(step.stepOrder, (stepCounts.get(step.stepOrder) ?? 0) + 1);
  }

  const submittedAtStr = formatDateTime(createdAt);
  const reviewedAtStr = formatDateTime(reviewedAt);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      size="xl"
      closeOnBackdropClick
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Kiri: Informasi Pengajuan */}
        <div className="space-y-3 rounded-xl border border-border bg-surface/35 p-4">
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-neutral/70">
              Informasi Pengajuan
            </h4>
            <StepStatusBadge status={status} />
          </div>

          <dl className="space-y-2.5 text-sm">
            {detailItems.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3"
              >
                <dt className="shrink-0 text-xs font-medium text-neutral/60">{item.label}</dt>
                <dd className="text-left text-xs font-semibold text-neutral sm:text-right">
                  {item.value}
                </dd>
              </div>
            ))}
            {submittedAtStr ? (
              <div className="flex flex-col gap-0.5 border-t border-border/50 pt-2 sm:flex-row sm:justify-between sm:gap-3">
                <dt className="shrink-0 text-xs font-medium text-neutral/60">Waktu Diajukan</dt>
                <dd className="text-left text-xs font-medium tabular-nums text-neutral/75 sm:text-right">
                  {submittedAtStr}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        {/* Kanan: Log Historikal Persetujuan */}
        <div className="space-y-3 rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 border-b border-border/70 pb-2.5">
            <History className="h-4 w-4 text-primary" aria-hidden="true" />
            <h4 className="text-xs font-bold uppercase tracking-wide text-neutral/70">
              Log Historikal Persetujuan
            </h4>
          </div>

          {approvalChain.length > 0 ? (
            <div className="space-y-2.5">
              {approvalChain.map((step, idx) => {
                const actedStr = formatDateTime(step.actedAt);
                const isParallel = (stepCounts.get(step.stepOrder) ?? 1) > 1;
                return (
                  <div
                    key={`${step.stepOrder}-${step.approverUserId}-${idx}`}
                    className={`rounded-xl border p-3 ${
                      step.status === 'rejected'
                        ? 'border-danger/30 bg-danger/5'
                        : step.status === 'approved'
                          ? 'border-primary/25 bg-primary/5'
                          : 'border-border bg-surface/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-primary">
                            Tahap {step.stepOrder}
                          </span>
                          {isParallel ? (
                            <span className="rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-neutral/70">
                              {step.stepMode === 'any' ? 'Salah satu' : 'Semua'}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-neutral">
                          {step.approverName || 'Approver'}
                          {step.positionName ? (
                            <span className="font-normal text-neutral/65">
                              {' '}
                              · {step.positionName}
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <StepStatusBadge status={step.status} />
                    </div>

                    {actedStr ? (
                      <p className="mt-1.5 text-[11px] tabular-nums text-neutral/60">
                        Waktu: {actedStr}
                      </p>
                    ) : null}

                    {step.notes ? (
                      <p
                        className={`mt-2 rounded-lg px-2.5 py-1.5 text-xs ${
                          step.status === 'rejected'
                            ? 'bg-danger/10 text-danger'
                            : 'bg-white/80 text-neutral/80'
                        }`}
                      >
                        <span className="font-semibold">
                          {step.status === 'rejected' ? 'Alasan Tolak:' : 'Catatan:'}
                        </span>{' '}
                        {step.notes}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              {status !== 'pending' && reviewedAtStr && reviewNotes ? (
                <div className="rounded-lg border border-border/70 bg-surface/40 px-3 py-2 text-xs text-neutral/75">
                  <span className="font-semibold">Ringkasan Akhir ({reviewedAtStr}):</span>{' '}
                  {reviewNotes}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-dashed border-border bg-surface/35 p-3.5 text-xs text-neutral/75">
              {status === 'pending' ? (
                <p>Menunggu persetujuan Admin / SuperAdmin.</p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-neutral">
                      Diproses oleh {reviewedBy ? 'Admin / Penyetuju' : 'Admin'}
                    </span>
                    <StepStatusBadge status={status} />
                  </div>
                  {reviewedAtStr ? (
                    <p className="tabular-nums text-neutral/60">Waktu: {reviewedAtStr}</p>
                  ) : null}
                  {reviewNotes ? (
                    <p
                      className={`rounded-lg px-2.5 py-1.5 ${
                        status === 'rejected'
                          ? 'bg-danger/10 text-danger'
                          : 'bg-white text-neutral/80'
                      }`}
                    >
                      <span className="font-semibold">
                        {status === 'rejected' ? 'Alasan Tolak:' : 'Catatan:'}
                      </span>{' '}
                      {reviewNotes}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
