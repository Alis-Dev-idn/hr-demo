import { CalendarClock, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AsyncSelect, Badge, Button, Card, DatePicker, Input, Select, Skeleton, Switch, TimePicker } from '../../components/atoms';
import { loadUserSelectOptions } from '../../lib/async-options';
import { ActionMenu, AlertBanner, EmptyState, FormField, PageHeader, Tabs } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  assignShiftApi,
  createShiftApi,
  deleteShiftApi,
  listShiftAssignmentsApi,
  listShiftsApi,
  updateShiftApi,
} from '../../features/attendance/attendance.api';
import type { ShiftAssignmentDto, ShiftDto } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { listUsersApi } from '../../features/users/users.api';
import type { UserDto } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { hasPermission } from '../../lib/rbac';
import { MyShiftPage } from './MyShiftPage';

const DAY_LABELS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface ShiftSchedulePageProps {
  defaultTab?: 'shifts' | 'assignments' | 'my-shifts';
}

export function ShiftSchedulePage({ defaultTab = 'shifts' }: ShiftSchedulePageProps) {
  const { t, locale } = useI18n();
  const { user, logout } = useAuth();
  const dayLabels = locale === 'id' ? DAY_LABELS_ID : DAY_LABELS_EN;

  const canReadShifts = hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionActionCode.READ);
  const canReadMyShifts = hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_SAYA, PermissionActionCode.READ);
  const initialTab: 'shifts' | 'assignments' | 'my-shifts' =
    defaultTab === 'my-shifts' && canReadMyShifts
      ? 'my-shifts'
      : canReadShifts
        ? (defaultTab === 'assignments' ? 'assignments' : 'shifts')
        : 'my-shifts';

  const [activeTab, setActiveTab] = useState<'shifts' | 'assignments' | 'my-shifts'>(initialTab);
  const [shifts, setShifts] = useState<ShiftDto[]>([]);
  const [assignments, setAssignments] = useState<ShiftAssignmentDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftDto | null>(null);
  const [shiftName, setShiftName] = useState('');
  const [shiftCode, setShiftCode] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [tolerance, setTolerance] = useState('15');
  const [workDays, setWorkDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [isDefault, setIsDefault] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isSavingShift, setIsSavingShift] = useState(false);

  const [deletingShift, setDeletingShift] = useState<ShiftDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState('');
  const [assignShiftId, setAssignShiftId] = useState('');
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isAssigning, setIsAssigning] = useState(false);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = t.attendance.shiftsPageTitle;
  }, [t.attendance.shiftsPageTitle]);

  const loadData = useCallback(async () => {
    if (!canReadShifts) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [shiftList, assignmentList] = await Promise.all([
        listShiftsApi(),
        listShiftAssignmentsApi(),
      ]);
      setShifts(shiftList);
      setAssignments(assignmentList);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const ensureUsersLoaded = useCallback(async () => {
    if (users.length > 0) return;
    try {
      const res = await listUsersApi({ page: 1, limit: 10 });
      setUsers(res.items);
    } catch {
      // Non-blocking fallback
    }
  }, [users.length]);

  const openShiftModal = (shift?: ShiftDto) => {
    if (shift) {
      setEditingShift(shift);
      setShiftName(shift.name);
      setShiftCode(shift.code);
      setStartTime(shift.startTime);
      setEndTime(shift.endTime);
      setTolerance(String(shift.lateToleranceMinutes));
      setWorkDays(shift.workDays);
      setIsDefault(shift.isDefault);
      setIsActive(shift.isActive);
    } else {
      setEditingShift(null);
      setShiftName('');
      setShiftCode('');
      setStartTime('08:00');
      setEndTime('17:00');
      setTolerance('15');
      setWorkDays([1, 2, 3, 4, 5]);
      setIsDefault(shifts.length === 0);
      setIsActive(true);
    }
    setIsShiftModalOpen(true);
  };

  const handleSaveShift = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSavingShift(true);
    setFeedback(null);
    try {
      const payload = {
        name: shiftName.trim(),
        code: shiftCode.trim().toUpperCase(),
        startTime,
        endTime,
        lateToleranceMinutes: Math.max(0, Number(tolerance) || 0),
        workDays: workDays.length > 0 ? workDays : [1, 2, 3, 4, 5],
        isDefault,
        isActive,
      };
      if (editingShift) {
        await updateShiftApi(editingShift.id, payload);
      } else {
        await createShiftApi(payload);
      }
      setIsShiftModalOpen(false);
      setFeedback({ variant: 'success', message: t.attendance.shiftSaved });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSavingShift(false);
    }
  };

  const handleToggleShiftActive = async (shift: ShiftDto) => {
    if (!canUpdate) return;
    try {
      await updateShiftApi(shift.id, { isActive: !shift.isActive });
      setFeedback({ variant: 'success', message: t.attendance.shiftSaved });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const handleDeleteShift = async () => {
    if (!deletingShift) return;
    setIsDeleting(true);
    try {
      await deleteShiftApi(deletingShift.id);
      setDeletingShift(null);
      setFeedback({ variant: 'success', message: t.attendance.shiftDeleted });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const openAssignModal = () => {
    setAssignUserId(users[0]?.idUser ?? '');
    setAssignShiftId(shifts[0]?.id ?? '');
    setEffectiveDate(new Date().toISOString().slice(0, 10));
    setIsAssignModalOpen(true);
    void ensureUsersLoaded();
  };

  const handleAssignShift = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assignUserId || !assignShiftId) return;
    setIsAssigning(true);
    try {
      await assignShiftApi({
        idUser: assignUserId,
        shiftId: assignShiftId,
        effectiveDate,
      });
      setIsAssignModalOpen(false);
      setFeedback({ variant: 'success', message: t.attendance.assignShiftSuccess });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const toggleWorkDay = (day: number) => {
    setWorkDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.attendance.shiftsTitle}
          subtitle={t.attendance.shiftsSubtitle}
          action={
            activeTab === 'shifts' && canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-shift',
                    label: t.attendance.addShift,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openShiftModal(),
                  },
                ]}
              />
            ) : activeTab === 'assignments' && canUpdate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'assign-shift',
                    label: t.attendance.assignShift,
                    icon: <Users className="h-4 w-4" aria-hidden="true" />,
                    disabled: shifts.length === 0,
                    onClick: openAssignModal,
                  },
                ]}
              />
            ) : null
          }
        />

        <Tabs
          variant="segmented"
          activeId={activeTab}
          onChange={(id) => {
            const next = id as 'shifts' | 'assignments' | 'my-shifts';
            setActiveTab(next);
            if (next === 'assignments') void ensureUsersLoaded();
          }}
          items={[
            ...(canReadShifts
              ? [
                  { id: 'shifts', label: t.attendance.tabMasterShift },
                  { id: 'assignments', label: t.attendance.tabAssignments },
                ]
              : []),
            ...(canReadMyShifts ? [{ id: 'my-shifts', label: t.nav.attendanceMyShifts }] : []),
          ]}
        />

        {activeTab === 'my-shifts' ? (
          <MyShiftPage embedded />
        ) : (
          <>

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
        {errorMsg ? (
          <AlertBanner
            variant="error"
            message={errorMsg}
            action={
              <Button variant="ghost" onClick={() => void loadData()} className="h-9 px-3 text-xs">
                {t.common.retry}
              </Button>
            }
          />
        ) : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </div>
        ) : activeTab === 'shifts' ? (
          shifts.length === 0 ? (
            <Card className="p-6">
              <EmptyState
                icon={<CalendarClock className="h-5 w-5" />}
                title={t.attendance.shiftsEmptyTitle}
                description={t.attendance.shiftsEmptyDesc}
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {shifts.map((shift) => (
                <Card key={shift.id} className="animate-card-enter space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-neutral">{shift.name}</h3>
                        <Badge variant="neutral" className="tabular-nums">{shift.code}</Badge>
                        {shift.isDefault ? <Badge variant="primary">Default</Badge> : null}
                        {canUpdate ? (
                          <Switch
                            id={`shift-status-${shift.id}`}
                            checked={shift.isActive}
                            onChange={() => void handleToggleShiftActive(shift)}
                          />
                        ) : null}
                        <Badge variant={shift.isActive ? 'tertiary' : 'neutral'}>
                          {shift.isActive ? t.common.active : t.common.inactive}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-primary tabular-nums">
                        {shift.startTime} – {shift.endTime}
                        <span className="ml-2 text-xs font-normal text-neutral/65">
                          ({t.attendance.shiftTolerance}: {shift.lateToleranceMinutes})
                        </span>
                      </p>
                    </div>
                    <ActionMenu
                      items={[
                        {
                          key: 'edit',
                          label: t.common.edit,
                          icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                          onClick: () => openShiftModal(shift),
                          hidden: !canUpdate,
                        },
                        {
                          key: 'delete',
                          label: t.common.delete,
                          icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                          variant: 'danger',
                          onClick: () => setDeletingShift(shift),
                          hidden: !canDelete,
                        },
                      ]}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                      const activeDay = shift.workDays.includes(d);
                      return (
                        <span
                          key={d}
                          className={`rounded-lg px-2 py-0.5 text-xs font-medium ${
                            activeDay
                              ? 'bg-primary/10 text-primary'
                              : 'bg-surface text-neutral/40'
                          }`}
                        >
                          {dayLabels[d]}
                        </span>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : assignments.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title={t.attendance.assignmentsEmptyTitle}
              description={t.attendance.assignmentsEmptyDesc}
            />
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3.5">{t.users.colUser}</th>
                    <th className="px-6 py-3.5">{t.attendance.colShift}</th>
                    <th className="px-6 py-3.5">{t.attendance.effectiveDate}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {assignments.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-6 py-4 font-semibold text-neutral">
                        @{item.user?.username ?? item.idUser}
                      </td>
                      <td className="px-6 py-4">
                        {item.shift ? (
                          <Badge variant="primary" className="tabular-nums">
                            {item.shift.name} ({item.shift.startTime}–{item.shift.endTime})
                          </Badge>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-neutral/70 tabular-nums">
                        {item.effectiveDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
          </>
        )}
      </div>

      <Modal
        isOpen={isShiftModalOpen}
        title={editingShift ? t.attendance.editShift : t.attendance.addShift}
        size="md"
        onClose={() => setIsShiftModalOpen(false)}
      >
        <form onSubmit={handleSaveShift} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="shift-name" label={t.attendance.shiftName} required>
              <Input id="shift-name" value={shiftName} onChange={(e) => setShiftName(e.target.value)} required />
            </FormField>
            <FormField id="shift-code" label={t.attendance.shiftCode} required>
              <Input id="shift-code" value={shiftCode} onChange={(e) => setShiftCode(e.target.value)} required />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField id="shift-start" label={t.attendance.shiftStart} required>
              <TimePicker id="shift-start" value={startTime} onChange={setStartTime} ariaLabel={t.attendance.shiftStart} />
            </FormField>
            <FormField id="shift-end" label={t.attendance.shiftEnd} required>
              <TimePicker id="shift-end" value={endTime} onChange={setEndTime} ariaLabel={t.attendance.shiftEnd} />
            </FormField>
            <FormField id="shift-tol" label={t.attendance.shiftTolerance}>
              <Input id="shift-tol" type="number" min={0} value={tolerance} onChange={(e) => setTolerance(e.target.value)} />
            </FormField>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-neutral">{t.attendance.shiftWorkDays}</p>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const selected = workDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleWorkDay(d)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-primary bg-primary text-white'
                        : 'border-border bg-surface text-neutral/70 hover:border-primary/40'
                    }`}
                  >
                    {dayLabels[d]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-surface/50 p-3.5">
            <Switch id="shift-default" checked={isDefault} onChange={setIsDefault} label={t.attendance.shiftDefault} />
            <Switch id="shift-active" checked={isActive} onChange={setIsActive} label={t.common.active} />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsShiftModalOpen(false)} disabled={isSavingShift}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSavingShift} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isAssignModalOpen}
        title={t.attendance.assignShift}
        size="sm"
        onClose={() => setIsAssignModalOpen(false)}
      >
        <form onSubmit={handleAssignShift} className="space-y-4">
          <FormField id="assign-user" label={t.users.colUser} required>
            <AsyncSelect
              id="assign-user"
              value={assignUserId}
              selectedOption={users.find((u) => u.idUser === assignUserId) ? { value: assignUserId, label: `@${users.find((u) => u.idUser === assignUserId)!.username}` } : null}
              onChange={(val) => setAssignUserId(val)}
              loadOptions={(p) => loadUserSelectOptions(p)}
              placeholder="Cari user..."
            />
          </FormField>
          <FormField id="assign-shift" label={t.attendance.colShift} required>
            <Select
              id="assign-shift"
              value={assignShiftId}
              onChange={setAssignShiftId}
              options={shifts.map((s) => ({ value: s.id, label: `${s.name} (${s.startTime}–${s.endTime})` }))}
            />
          </FormField>
          <FormField id="assign-date" label={t.attendance.effectiveDate} required>
            <DatePicker id="assign-date" value={effectiveDate} onChange={setEffectiveDate} ariaLabel={t.attendance.effectiveDate} />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsAssignModalOpen(false)} disabled={isAssigning}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isAssigning} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingShift)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.attendance.deleteShiftTitle}
        description={`${t.attendance.deleteShiftDesc} (${deletingShift?.name ?? ''})`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDeleteShift}
        onCancel={() => setDeletingShift(null)}
      />
    </DashboardLayout>
  );
}
