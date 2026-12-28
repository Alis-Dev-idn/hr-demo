import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge, Button, Card, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, FormField, PageHeader } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  createHolidayApi,
  deleteHolidayApi,
  listHolidaysApi,
  updateHolidayApi,
} from '../../features/attendance/attendance.api';
import type { HolidayDto, HolidayType } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { hasPermission } from '../../lib/rbac';

export function HolidayCalendarPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const currentYear = new Date().getFullYear();

  const [items, setItems] = useState<HolidayDto[]>([]);
  const [filterYear, setFilterYear] = useState(String(currentYear));
  const [filterType, setFilterType] = useState<'' | HolidayType>('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<HolidayDto | null>(null);
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<HolidayType>('company');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [deleting, setDeleting] = useState<HolidayDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_KALENDER_LIBUR, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_KALENDER_LIBUR, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_KALENDER_LIBUR, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = t.attendance.holidaysPageTitle;
  }, [t.attendance.holidaysPageTitle]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listHolidaysApi({
        year: filterYear ? Number(filterYear) : undefined,
        type: filterType || undefined,
      });
      setItems(res);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [filterYear, filterType, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openModal = (item?: HolidayDto) => {
    if (item) {
      setEditing(item);
      setDate(item.date);
      setName(item.name);
      setType(item.type);
      setDescription(item.description ?? '');
    } else {
      setEditing(null);
      setDate(`${currentYear}-01-01`);
      setName('');
      setType('company');
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    try {
      const payload = {
        date,
        name: name.trim(),
        type,
        description: description.trim() || undefined,
      };
      if (editing) {
        await updateHolidayApi(editing.id, payload);
      } else {
        await createHolidayApi(payload);
      }
      setIsModalOpen(false);
      setFeedback({ variant: 'success', message: t.attendance.holidaySaved });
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

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteHolidayApi(deleting.id);
      setDeleting(null);
      setFeedback({ variant: 'success', message: t.attendance.holidayDeleted });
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

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.attendance.holidaysTitle}
          subtitle={t.attendance.holidaysSubtitle}
          action={
            canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-holiday',
                    label: t.attendance.addHoliday,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openModal(),
                  },
                ]}
              />
            ) : null
          }
        />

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
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
            <Select
              value={filterYear}
              onChange={setFilterYear}
              ariaLabel={t.attendance.holidayDate}
              options={[
                { value: '', label: t.attendance.allYears },
                { value: String(currentYear - 1), label: String(currentYear - 1) },
                { value: String(currentYear), label: String(currentYear) },
                { value: String(currentYear + 1), label: String(currentYear + 1) },
              ]}
              className="sm:w-44"
            />
            <Select
              value={filterType}
              onChange={(val) => setFilterType(val as '' | HolidayType)}
              ariaLabel={t.attendance.holidayType}
              options={[
                { value: '', label: t.attendance.allTypes },
                { value: 'national', label: t.attendance.holidayNational },
                { value: 'company', label: t.attendance.holidayCompany },
              ]}
              className="sm:w-48"
            />
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<CalendarDays className="h-5 w-5" />}
                title={t.attendance.holidaysEmptyTitle}
                description={t.attendance.holidaysEmptyDesc}
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-surface px-2.5 py-1 text-xs font-bold text-neutral tabular-nums">
                        {item.date}
                      </span>
                      <span className="font-semibold text-neutral">{item.name}</span>
                      <Badge variant={item.type === 'national' ? 'secondary' : 'primary'}>
                        {item.type === 'national'
                          ? t.attendance.holidayNational
                          : t.attendance.holidayCompany}
                      </Badge>
                    </div>
                    {item.description ? (
                      <p className="text-xs text-neutral/65">{item.description}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1">
                    {canUpdate ? (
                      <Button
                        variant="ghost"
                        onClick={() => openModal(item)}
                        aria-label={`${t.common.edit} ${item.name}`}
                        className="h-9 w-9 p-0"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <Button
                        variant="ghost"
                        onClick={() => setDeleting(item)}
                        aria-label={`${t.common.delete} ${item.name}`}
                        className="h-9 w-9 p-0 text-danger hover:bg-danger/10"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        title={editing ? t.attendance.editHoliday : t.attendance.addHoliday}
        size="sm"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormField id="holiday-date" label={t.attendance.holidayDate} required>
            <DatePicker id="holiday-date" value={date} onChange={setDate} ariaLabel={t.attendance.holidayDate} />
          </FormField>
          <FormField id="holiday-name" label={t.attendance.holidayName} required>
            <Input id="holiday-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </FormField>
          <FormField id="holiday-type" label={t.attendance.holidayType} required>
            <Select
              id="holiday-type"
              value={type}
              onChange={(val) => setType(val as HolidayType)}
              options={[
                { value: 'company', label: t.attendance.holidayCompany },
                { value: 'national', label: t.attendance.holidayNational },
              ]}
            />
          </FormField>
          <FormField id="holiday-desc" label={t.attendance.holidayDesc}>
            <Input id="holiday-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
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

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.attendance.deleteHolidayTitle}
        description={`${t.attendance.deleteHolidayDesc} (${deleting?.name ?? ''})`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </DashboardLayout>
  );
}
