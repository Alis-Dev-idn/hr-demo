import { ArrowLeft, ArrowRight, ClipboardCheck, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { AsyncSelect, Badge, Button, Card, Checkbox, DatePicker, Select, Skeleton } from '../../components/atoms';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { ActionMenu, AlertBanner, EmptyState, FormField, PageHeader, Tabs } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  createOnboardingApi,
  deleteOnboardingApi,
  listEmployeesApi,
  listOnboardingApi,
  updateOnboardingApi,
} from '../../features/employees/employees.api';
import type {
  EmployeeDto,
  EmployeeOnboardingDto,
  OnboardingStatus,
} from '../../features/employees/employees.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { useFeedback } from '../../lib/toast';

const KANBAN_COLUMNS: Array<{ id: OnboardingStatus; label: string; dotClass: string }> = [
  { id: 'todo', label: 'To Do', dotClass: 'bg-neutral/45' },
  { id: 'in_progress', label: 'In Progress', dotClass: 'bg-secondary' },
  { id: 'done', label: 'Done', dotClass: 'bg-tertiary' },
];

export function OnboardingPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState<'onboarding' | 'offboarding'>('onboarding');
  const [items, setItems] = useState<EmployeeOnboardingDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useFeedback();

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<OnboardingStatus | null>(null);
  const columnRefs = useRef<Record<OnboardingStatus, HTMLDivElement | null>>({
    todo: null,
    in_progress: null,
    done: null,
  });
  const itemsRef = useRef<EmployeeOnboardingDto[]>(items);
  itemsRef.current = items;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [processType, setProcessType] = useState<'onboarding' | 'offboarding'>('onboarding');
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [checklistText, setChecklistText] = useState('Buat akun email\nSerah terima laptop\nOrientasi SOP');
  const [isSaving, setIsSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = `${t.hrMod.onboardingTitle} | ${t.common.appName}`;
  }, [t.hrMod.onboardingTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      setItems(await listOnboardingApi());
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openModal = async () => {
    setProcessType(tab);
    setIsModalOpen(true);
    if (employees.length === 0) {
      try {
        const res = await listEmployeesApi({ page: 1, limit: 10 });
        setEmployees(res.items);
        if (res.items[0]) setEmployeeId(res.items[0].id);
      } catch {
        // non-blocking
      }
    } else if (!employeeId && employees[0]) {
      setEmployeeId(employees[0].id);
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!employeeId) return;
    const parsedItems = checklistText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((label) => ({ label, done: false }));
    if (parsedItems.length === 0) return;

    setIsSaving(true);
    setFeedback(null);
    try {
      await createOnboardingApi({
        employeeId,
        processType,
        status: 'todo',
        targetDate,
        items: parsedItems,
      });
      setIsModalOpen(false);
      setFeedback({ variant: 'success', message: t.hrMod.onboardingSaved });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleItem = async (record: EmployeeOnboardingDto, idx: number) => {
    if (!canUpdate) return;
    const nextItems = record.items.map((it, i) => (i === idx ? { ...it, done: !it.done } : it));
    try {
      const updated = await updateOnboardingApi(record.id, { items: nextItems });
      setItems((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const moveCardStatus = async (record: EmployeeOnboardingDto, nextStatus: OnboardingStatus) => {
    if (!canUpdate || record.status === nextStatus) return;
    const prevItems = items;
    setItems((curr) => curr.map((r) => (r.id === record.id ? { ...r, status: nextStatus } : r)));
    try {
      const updated = await updateOnboardingApi(record.id, { status: nextStatus });
      setItems((curr) => curr.map((r) => (r.id === record.id ? updated : r)));
    } catch (error) {
      setItems(prevItems);
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const handleCardPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, recordId: string) => {
    if (!canUpdate) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    setDraggedId(recordId);
    let activeTargetCol: OnboardingStatus | null = null;

    const findColumnAtPoint = (clientX: number, clientY: number): OnboardingStatus | null => {
      for (const col of KANBAN_COLUMNS) {
        const el = columnRefs.current[col.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom
        ) {
          return col.id;
        }
      }
      return null;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const col = findColumnAtPoint(ev.clientX, ev.clientY);
      activeTargetCol = col;
      setDragOverCol(col);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      setDraggedId(null);
      setDragOverCol(null);
    };

    const handlePointerCancel = () => {
      cleanup();
    };

    const handlePointerUp = async () => {
      const targetCol = activeTargetCol;
      cleanup();
      if (!targetCol) return;
      const targetRecord = itemsRef.current.find((it) => it.id === recordId);
      if (!targetRecord) return;
      await moveCardStatus(targetRecord, targetCol);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await deleteOnboardingApi(deletingId);
      setDeletingId(null);
      setFeedback({ variant: 'success', message: t.hrMod.onboardingDeleted });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = items.filter((i) => i.processType === tab);
  const isOnboarding = tab === 'onboarding';
  const cardHeaderClass = isOnboarding
    ? 'border-b border-primary/20 bg-primary/10 text-primary'
    : 'border-b border-secondary/25 bg-secondary/12 text-secondary';

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.onboardingTitle}
          subtitle={t.hrMod.onboardingSubtitle}
          action={
            canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-onboarding',
                    label: t.hrMod.addOnboarding,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => void openModal(),
                  },
                ]}
              />
            ) : null
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            variant="segmented"
            activeId={tab}
            onChange={(id) => setTab(id as 'onboarding' | 'offboarding')}
            items={[
              { id: 'onboarding', label: t.hrMod.processOnboarding },
              { id: 'offboarding', label: t.hrMod.processOffboarding },
            ]}
          />
          <Badge variant={isOnboarding ? 'primary' : 'secondary'}>
            {isOnboarding ? 'Tema Hijau: Onboarding Karyawan' : 'Tema Amber: Offboarding Karyawan'}
          </Badge>
        </div>

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-56 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-6">
            <EmptyState icon={<ClipboardCheck className="h-5 w-5" />} title={t.hrMod.onboardingEmpty} description={t.hrMod.onboardingSubtitle} />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {KANBAN_COLUMNS.map((col, colIdx) => {
              const colCards = filtered.filter((rec) => (rec.status ?? 'todo') === col.id);
              const isOver = dragOverCol === col.id;
              return (
                <div
                  key={col.id}
                  ref={(el) => {
                    columnRefs.current[col.id] = el;
                  }}
                  className={`flex min-h-[260px] flex-col gap-3 rounded-2xl border p-3.5 transition-colors duration-150 motion-reduce:transition-none ${
                    isOver
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                      : 'border-border bg-surface/55'
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dotClass}`} aria-hidden="true" />
                      <h2 className="font-display text-sm font-bold text-neutral">{col.label}</h2>
                    </div>
                    <Badge variant="neutral" className="tabular-nums">{colCards.length}</Badge>
                  </div>

                  {colCards.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border/80 p-4 text-center text-xs text-neutral/50">
                      Seret kartu ke sini untuk {col.label}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {colCards.map((rec) => {
                        const doneCount = rec.items.filter((it) => it.done).length;
                        const prevCol = colIdx > 0 ? KANBAN_COLUMNS[colIdx - 1] : undefined;
                        const nextCol = colIdx < KANBAN_COLUMNS.length - 1 ? KANBAN_COLUMNS[colIdx + 1] : undefined;
                        return (
                          <div key={rec.id}>
                            <Card
                              padding="none"
                              className={`animate-card-enter overflow-hidden transition-all duration-150 motion-reduce:transition-none ${
                                draggedId === rec.id
                                  ? 'scale-[1.02] opacity-80 shadow-lg ring-2 ring-primary/35 motion-reduce:transform-none'
                                  : canUpdate
                                    ? 'hover:shadow-md'
                                    : ''
                              }`}
                            >
                            <div className={`flex items-start justify-between gap-2 px-4 py-3 ${cardHeaderClass}`}>
                              <div className="flex min-w-0 items-start gap-1.5">
                                {canUpdate ? (
                                  <button
                                    type="button"
                                    onPointerDown={(e) => handleCardPointerDown(e, rec.id)}
                                    aria-label={`Geser kartu ${rec.employee ? rec.employee.fullName : rec.employeeId}`}
                                    title="Geser kartu untuk pindah status"
                                    className="-ml-1.5 flex h-8 w-7 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-current/70 transition-colors hover:bg-black/5 hover:text-current active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                                  >
                                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                ) : null}
                                <div className="min-w-0">
                                  <h3 className="truncate font-display text-sm font-bold text-neutral">
                                    {rec.employee ? `${rec.employee.fullName} (${rec.employee.employeeNumber})` : rec.employeeId}
                                  </h3>
                                  <p className="text-[11px] font-medium text-neutral/70 tabular-nums">
                                    {t.hrMod.targetDate}: {rec.targetDate}
                                  </p>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <Badge variant={doneCount === rec.items.length ? 'tertiary' : 'neutral'} className="tabular-nums">
                                  {doneCount}/{rec.items.length}
                                </Badge>
                                {canDelete ? (
                                  <Button
                                    variant="ghost"
                                    onClick={() => setDeletingId(rec.id)}
                                    className="h-7 w-7 p-0 text-danger hover:bg-danger/10"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </Button>
                                ) : null}
                              </div>
                            </div>

                            <div className="space-y-2 p-4">
                              {rec.items.map((item, idx) => (
                                <label key={`${rec.id}-${idx}`} className="flex cursor-pointer items-center gap-2 text-xs text-neutral">
                                  <Checkbox checked={item.done} onChange={() => void handleToggleItem(rec, idx)} disabled={!canUpdate} />
                                  <span className={item.done ? 'text-neutral/50 line-through' : ''}>{item.label}</span>
                                </label>
                              ))}

                              {canUpdate ? (
                                <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={!prevCol}
                                    onClick={() => prevCol && void moveCardStatus(rec, prevCol.id)}
                                    className="h-7 px-2 text-[11px]"
                                  >
                                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                    <span>Mundur</span>
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={!nextCol}
                                    onClick={() => nextCol && void moveCardStatus(rec, nextCol.id)}
                                    className="h-7 px-2 text-[11px]"
                                  >
                                    <span>Lanjut</span>
                                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                  </Button>
                                </div>
                              ) : null}
                            </div>
                          </Card>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} title={t.hrMod.addOnboarding} size="md" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField id="o-emp" label={t.hrMod.fullNameLabel} required>
            <AsyncSelect
              id="o-emp"
              value={employeeId}
              selectedOption={employees.find((e) => e.id === employeeId) ? { value: employeeId, label: `${employees.find((e) => e.id === employeeId)!.fullName} (${employees.find((e) => e.id === employeeId)!.employeeNumber})` } : null}
              onChange={(val) => setEmployeeId(val)}
              loadOptions={(p) => loadEmployeeSelectOptions(p)}
              placeholder="Cari pegawai..."
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="o-type" label={t.hrMod.processType} required>
              <Select
                id="o-type"
                value={processType}
                onChange={(val) => setProcessType(val as 'onboarding' | 'offboarding')}
                options={[
                  { value: 'onboarding', label: t.hrMod.processOnboarding },
                  { value: 'offboarding', label: t.hrMod.processOffboarding },
                ]}
              />
            </FormField>
            <FormField id="o-date" label={t.hrMod.targetDate} required>
              <DatePicker id="o-date" value={targetDate} onChange={setTargetDate} ariaLabel={t.hrMod.targetDate} />
            </FormField>
          </div>
          <FormField id="o-items" label={t.hrMod.checklistLabel} required>
            <textarea
              id="o-items"
              rows={4}
              value={checklistText}
              onChange={(e) => setChecklistText(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-neutral focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              required
            />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>{t.common.cancel}</Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.common.delete}
        description={t.hrMod.onboardingSubtitle}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </DashboardLayout>
  );
}
