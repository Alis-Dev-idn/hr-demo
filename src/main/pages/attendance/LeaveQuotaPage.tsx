import { Pencil, PieChart, Plus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AsyncSelect, Badge, Button, Card, Input, Select, Skeleton } from '../../components/atoms';
import { loadEmployeeUserSelectOptions } from '../../lib/async-options';
import { ActionMenu, AlertBanner, CardToolbar, EmptyState, FormField, PageHeader } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { listLeaveQuotasApi, upsertLeaveQuotaApi } from '../../features/attendance/attendance.api';
import type { LeaveQuotaDto } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { listUsersApi } from '../../features/users/users.api';
import type { UserDto } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { hasPermission } from '../../lib/rbac';

export function LeaveQuotaPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const currentYear = new Date().getFullYear();

  const [items, setItems] = useState<LeaveQuotaDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [filterYear, setFilterYear] = useState(String(currentYear));
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formUserId, setFormUserId] = useState('');
  const [formYear, setFormYear] = useState(String(currentYear));
  const [formTotalDays, setFormTotalDays] = useState('12');
  const [isSaving, setIsSaving] = useState(false);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_KUOTA_CUTI, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_KUOTA_CUTI, PermissionActionCode.UPDATE);

  useEffect(() => {
    if (!embedded) {
      document.title = t.attendance.leaveQuotasPageTitle;
    }
  }, [embedded, t.attendance.leaveQuotasPageTitle]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listLeaveQuotasApi({
        year: filterYear ? Number(filterYear) : undefined,
      });
      setItems(res);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [filterYear, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const ensureUsersLoaded = useCallback(async () => {
    if (users.length > 0) return;
    try {
      const res = await listUsersApi({ page: 1, limit: 10 });
      setUsers(res.items);
    } catch {
      // ignore non-blocking
    }
  }, [users.length]);

  const openModal = (item?: LeaveQuotaDto) => {
    if (item) {
      setFormUserId(item.idUser);
      setFormYear(String(item.year));
      setFormTotalDays(String(item.totalDays));
    } else {
      setFormUserId(users[0]?.idUser ?? '');
      setFormYear(filterYear || String(currentYear));
      setFormTotalDays('12');
    }
    setIsModalOpen(true);
    void ensureUsersLoaded();
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formUserId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      await upsertLeaveQuotaApi({
        idUser: formUserId,
        year: Number(formYear) || currentYear,
        totalDays: Math.max(0, Number(formTotalDays) || 0),
      });
      setIsModalOpen(false);
      setFeedback({ variant: 'success', message: t.attendance.leaveQuotaSaved });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const content = (
    <>
      <div className="w-full space-y-4 sm:space-y-6">
        {!embedded ? (
          <PageHeader
            title={t.attendance.leaveQuotasTitle}
            subtitle={t.attendance.leaveQuotasSubtitle}
            action={
              canCreate ? (
                <ActionMenu
                  alwaysMenu
                  size="md"
                  triggerVariant="ghost"
                  items={[
                    {
                      key: 'add-quota',
                      label: t.attendance.upsertLeaveQuota,
                      icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                      onClick: () => openModal(),
                    },
                  ]}
                />
              ) : null
            }
          />
        ) : null}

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

        <Card padding="none" className="overflow-hidden">
          <CardToolbar
            left={
              <Select
                value={filterYear}
                onChange={setFilterYear}
                ariaLabel={t.attendance.yearLabel}
                options={[
                  { value: '', label: t.attendance.allYears },
                  { value: String(currentYear - 1), label: String(currentYear - 1) },
                  { value: String(currentYear), label: String(currentYear) },
                  { value: String(currentYear + 1), label: String(currentYear + 1) },
                ]}
                className="sm:w-44"
              />
            }
            right={
              embedded && canCreate ? (
                <Button onClick={() => openModal()} className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.attendance.upsertLeaveQuota}</span>
                </Button>
              ) : undefined
            }
          />

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<PieChart className="h-5 w-5" />}
                title={t.attendance.leaveQuotasEmptyTitle}
                description={t.attendance.leaveQuotasEmptyDesc}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3.5">{t.users.colUser}</th>
                    <th className="px-6 py-3.5">{t.attendance.yearLabel}</th>
                    <th className="px-6 py-3.5">{t.attendance.totalQuotaDays}</th>
                    <th className="px-6 py-3.5">{t.attendance.usedQuotaDays}</th>
                    <th className="px-6 py-3.5">{t.attendance.remainingQuotaDays}</th>
                    {canUpdate ? <th className="px-6 py-3.5 text-right">{t.common.actions}</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-6 py-4 font-semibold text-neutral">
                        @{item.user?.username ?? item.idUser}
                      </td>
                      <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">{item.year}</td>
                      <td className="px-6 py-4 font-medium text-neutral tabular-nums">
                        {item.totalDays} {t.attendance.daysUnit}
                      </td>
                      <td className="px-6 py-4 text-neutral/75 tabular-nums">
                        {item.usedDays} {t.attendance.daysUnit}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={item.remainingDays === 0 ? 'secondary' : 'tertiary'} className="tabular-nums">
                          {item.remainingDays} {t.attendance.daysUnit}
                        </Badge>
                      </td>
                      {canUpdate ? (
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" onClick={() => openModal(item)} className="h-9 px-3 text-xs">
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.common.edit}</span>
                          </Button>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        title={t.attendance.upsertLeaveQuota}
        size="sm"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormField id="quota-user" label="Pegawai" required>
            <AsyncSelect
              id="quota-user"
              value={formUserId}
              selectedOption={
                users.find((u) => u.idUser === formUserId)
                  ? {
                      value: formUserId,
                      label: `@${users.find((u) => u.idUser === formUserId)!.username}`,
                    }
                  : null
              }
              onChange={(val) => setFormUserId(val)}
              loadOptions={(p) => loadEmployeeUserSelectOptions(p)}
              placeholder="Cari nama pegawai..."
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="quota-year" label={t.attendance.yearLabel} required>
              <Input id="quota-year" type="number" min={2000} max={2100} value={formYear} onChange={(e) => setFormYear(e.target.value)} required />
            </FormField>
            <FormField id="quota-days" label={t.attendance.totalQuotaDays} required>
              <Input id="quota-days" type="number" min={0} max={365} value={formTotalDays} onChange={(e) => setFormTotalDays(e.target.value)} required />
            </FormField>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );

  if (embedded) return content;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      {content}
    </DashboardLayout>
  );
}
