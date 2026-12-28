import { ChevronDown, ChevronRight, Eye, FileText, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, DatePicker, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, PageHeader, Pagination, SearchInput, Tabs } from '../../components/molecules';
import { Modal, ResponsiveFilterBar } from '../../components/organisms';
import { useMobileFilterDraft } from '../../lib/use-mobile-filter-draft';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import {
  listAuditLogsApi,
  listDailyAuditLogsApi,
  type AuditActorScope,
  type AuditLogItem,
  type DailyAuditLogItem,
} from '../../features/audit-logs/auditLogs.api';
import { useAuth } from '../../features/auth/auth.context';
import { loadUserSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { isActualSuperAdmin, isStandaloneMode } from '../../lib/rbac';

function formatEpochTimeOnly(epoch: number): string {
  return new Date(epoch).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatEpochDateTime(epoch: number): string {
  return new Date(epoch).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDiffVal(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val);
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return 'Kosong (0 item)';
    return val
      .map((item) => {
        if (item && typeof item === 'object' && 'code' in (item as Record<string, unknown>)) {
          const obj = item as { code: unknown; actions?: unknown[] };
          return `${obj.code} [${Array.isArray(obj.actions) ? obj.actions.join(', ') : ''}]`;
        }
        return typeof item === 'object' ? JSON.stringify(item) : String(item);
      })
      .join(', ');
  }
  return JSON.stringify(val);
}

export function AuditLogsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState<DailyAuditLogItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [scopeTab, setScopeTab] = useState<AuditActorScope | ''>('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [ownerFilterLabel, setOwnerFilterLabel] = useState('');
  const [actionFilter, setActionFilter] = useState<'CREATE' | 'UPDATE' | 'DELETE' | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [selectedDay, setSelectedDay] = useState<DailyAuditLogItem | null>(null);
  const [dayLogs, setDayLogs] = useState<AuditLogItem[]>([]);
  const [dayPage, setDayPage] = useState(1);
  const [dayTotalPages, setDayTotalPages] = useState(1);
  const [dayTotal, setDayTotal] = useState(0);
  const [isLoadingDay, setIsLoadingDay] = useState(false);
  const [detailActionFilter, setDetailActionFilter] = useState<'CREATE' | 'UPDATE' | 'DELETE' | ''>('');
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const actorIdParam = searchParams.get('actorId') ?? '';

  useEffect(() => {
    document.title = t.auditLogs.pageTitle;
  }, [t.auditLogs.pageTitle]);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await listDailyAuditLogsApi({
        page,
        limit: 5,
        search,
        action: actionFilter,
        actorId: actorIdParam || undefined,
        scope: scopeTab || undefined,
        ownerId: ownerFilter || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setItems(data.items);
      setTotalPages(data.pagination.totalPages);
      setTotal(data.pagination.total);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [page, search, actionFilter, actorIdParam, scopeTab, ownerFilter, startDate, endDate, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const loadDayDetails = useCallback(
    async (dateStr: string, targetPage: number, targetAction: 'CREATE' | 'UPDATE' | 'DELETE' | '') => {
      setIsLoadingDay(true);
      try {
        const data = await listAuditLogsApi({
          page: targetPage,
          limit: 5,
          search,
          action: targetAction,
          actorId: actorIdParam || undefined,
          scope: scopeTab || undefined,
          ownerId: ownerFilter || undefined,
          startDate: dateStr,
          endDate: dateStr,
        });
        setDayLogs(data.items);
        setDayTotalPages(data.pagination.totalPages);
        setDayTotal(data.pagination.total);
      } catch (error) {
        setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
      } finally {
        setIsLoadingDay(false);
      }
    },
    [search, actorIdParam, scopeTab, ownerFilter, t.errors.unexpected, t.errors.network]
  );

  const openDayModal = (day: DailyAuditLogItem) => {
    setSelectedDay(day);
    setDayPage(1);
    setDetailActionFilter(actionFilter);
    setExpandedLogIds({});
  };

  useEffect(() => {
    if (!selectedDay) return;
    void loadDayDetails(selectedDay.date, dayPage, detailActionFilter);
  }, [selectedDay, dayPage, detailActionFilter, loadDayDetails]);

  const toggleExpandLog = (id: string) => {
    setExpandedLogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const actionOptions = [
    { value: '', label: t.auditLogs.allActions },
    { value: 'CREATE', label: t.auditLogs.actionCreate },
    { value: 'UPDATE', label: t.auditLogs.actionUpdate },
    { value: 'DELETE', label: t.auditLogs.actionDelete },
  ];

  const getActionBadge = (action: AuditLogItem['action']) => {
    if (action === 'CREATE') return { variant: 'tertiary' as const, className: '' };
    if (action === 'UPDATE') return { variant: 'secondary' as const, className: '' };
    return { variant: 'neutral' as const, className: 'bg-danger/10 text-danger border-danger/20' };
  };

  const canSeeSuperAdminScopes = isActualSuperAdmin(user) && !isStandaloneMode(user);
  const title = isStandaloneMode(user) ? t.auditLogs.titleStandalone : t.auditLogs.titleSaas;

  const appliedAuditFilters = useMemo(
    () => ({ ownerFilter, ownerFilterLabel, actionFilter, startDate, endDate }),
    [ownerFilter, ownerFilterLabel, actionFilter, startDate, endDate]
  );

  const {
    draft: draftAuditFilters,
    setDraft: setDraftAuditFilters,
    openMobileFilters,
    applyMobileFilters,
  } = useMobileFilterDraft(appliedAuditFilters, (next) => {
    setOwnerFilter(next.ownerFilter);
    setOwnerFilterLabel(next.ownerFilterLabel);
    setActionFilter(next.actionFilter);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setPage(1);
  });

  const activeAuditFilterCount =
    (ownerFilter ? 1 : 0) +
    (actionFilter ? 1 : 0) +
    (startDate ? 1 : 0) +
    (endDate ? 1 : 0);

  const resetAuditFilters = () => {
    setSearch('');
    setOwnerFilter('');
    setOwnerFilterLabel('');
    setActionFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={title}
          subtitle={t.auditLogs.subtitle}
          action={
            <ActionMenu
              alwaysMenu
              size="md"
              triggerVariant="ghost"
              items={[
                {
                  key: 'retry',
                  label: t.common.retry,
                  icon: <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />,
                  disabled: isLoading,
                  onClick: () => void loadLogs(),
                },
              ]}
            />
          }
        />

        {canSeeSuperAdminScopes ? (
          <Tabs
            activeId={scopeTab}
            onChange={(id) => {
              setScopeTab(id as AuditActorScope | '');
              if (id === 'superadmin' || id === '') {
                setOwnerFilter('');
                setOwnerFilterLabel('');
              }
              setPage(1);
            }}
            items={[
              { id: '', label: 'Semua Log' },
              { id: 'superadmin', label: 'SuperAdmin' },
              { id: 'admin', label: 'Admin' },
              { id: 'employee', label: 'Pegawai / User' },
            ]}
          />
        ) : null}

        <Card padding="none" className="overflow-hidden">
          <ResponsiveFilterBar
            activeFilterCount={activeAuditFilterCount}
            onOpenMobileFilters={openMobileFilters}
            onApplyMobileFilters={applyMobileFilters}
            onResetFilters={resetAuditFilters}
            modalTitle="Filter Audit Log"
            search={
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder={t.auditLogs.searchPlaceholder}
              />
            }
            renderFilters={() => (
              <>
                {canSeeSuperAdminScopes && (scopeTab === 'admin' || scopeTab === 'employee') ? (
                  <AsyncSelect
                    value={draftAuditFilters.ownerFilter}
                    selectedOption={
                      draftAuditFilters.ownerFilter
                        ? { value: draftAuditFilters.ownerFilter, label: draftAuditFilters.ownerFilterLabel }
                        : null
                    }
                    onChange={(val, opt) =>
                      setDraftAuditFilters((prev) => ({
                        ...prev,
                        ownerFilter: val,
                        ownerFilterLabel: opt?.label ?? '',
                      }))
                    }
                    loadOptions={loadUserSelectOptions}
                    isClearable
                    placeholder="Filter per Admin / Akun..."
                    className="w-full"
                  />
                ) : null}
                <Select
                  options={actionOptions}
                  value={draftAuditFilters.actionFilter}
                  onChange={(val) =>
                    setDraftAuditFilters((prev) => ({
                      ...prev,
                      actionFilter: (val as 'CREATE' | 'UPDATE' | 'DELETE' | '') ?? '',
                    }))
                  }
                  placeholder={t.auditLogs.allActions}
                  className="w-full"
                />
                <DatePicker
                  value={draftAuditFilters.startDate}
                  onChange={(val) =>
                    setDraftAuditFilters((prev) => ({ ...prev, startDate: val }))
                  }
                  placeholder="Start date"
                  className="w-full"
                />
                <DatePicker
                  value={draftAuditFilters.endDate}
                  onChange={(val) =>
                    setDraftAuditFilters((prev) => ({ ...prev, endDate: val }))
                  }
                  placeholder="End date"
                  className="w-full"
                />
              </>
            )}
          />
        </Card>

        {errorMsg ? (
          <AlertBanner
            variant="error"
            message={errorMsg}
            action={
              <Button variant="ghost" onClick={() => void loadLogs()} className="h-9 px-3 text-xs">
                {t.common.retry}
              </Button>
            }
          />
        ) : null}

        <Card className="overflow-hidden p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title={t.auditLogs.emptyTitle}
                description={t.auditLogs.emptyDesc}
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface/60 text-xs font-semibold uppercase tracking-wider text-neutral/70">
                      <th className="px-5 py-3">Tanggal</th>
                      <th className="px-4 py-3">Ringkasan Aksi</th>
                      <th className="px-4 py-3">Aktor &amp; Modul</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-5 py-3 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((day) => (
                      <tr key={day.date} className="transition-colors hover:bg-surface/40">
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <p className="font-semibold text-neutral">{formatDayLabel(day.date)}</p>
                          <p className="text-xs text-neutral/60 tabular-nums">
                            Terakhir: {formatEpochDateTime(day.latestAt)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {day.createCount > 0 ? (
                              <Badge variant="tertiary" className="tabular-nums">
                                CREATE: {day.createCount}
                              </Badge>
                            ) : null}
                            {day.updateCount > 0 ? (
                              <Badge variant="secondary" className="tabular-nums">
                                UPDATE: {day.updateCount}
                              </Badge>
                            ) : null}
                            {day.deleteCount > 0 ? (
                              <Badge
                                variant="neutral"
                                className="border-danger/20 bg-danger/10 text-danger tabular-nums"
                              >
                                DELETE: {day.deleteCount}
                              </Badge>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-semibold text-neutral tabular-nums">
                            {day.actorsCount} aktor
                          </p>
                          <p className="mt-0.5 line-clamp-1 font-mono text-xs text-neutral/60">
                            {day.modules.slice(0, 4).join(', ')}
                            {day.modules.length > 4 ? ` +${day.modules.length - 4} lainnya` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Badge variant="primary" className="tabular-nums">
                            {day.totalActions} aksi
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDayModal(day)}
                            title={`Lihat semua log tanggal ${day.date}`}
                            aria-label={`Lihat semua log tanggal ${day.date}`}
                            className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-border px-5 py-3.5">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  limit={5}
                  summaryText={`${(page - 1) * 20 + 1}–${Math.min(page * 20, total)} / ${total} hari`}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? `Detail Log Aksi — ${formatDayLabel(selectedDay.date)}` : 'Detail Log Aksi'}
        size="xl"
      >
        {selectedDay ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface/50 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" className="tabular-nums">
                  {selectedDay.totalActions} Total Aksi
                </Badge>
                <Badge variant="tertiary" className="tabular-nums">
                  CREATE: {selectedDay.createCount}
                </Badge>
                <Badge variant="secondary" className="tabular-nums">
                  UPDATE: {selectedDay.updateCount}
                </Badge>
                <Badge
                  variant="neutral"
                  className="border-danger/20 bg-danger/10 text-danger tabular-nums"
                >
                  DELETE: {selectedDay.deleteCount}
                </Badge>
                <span className="font-medium text-neutral/70 tabular-nums">
                  &middot; {selectedDay.actorsCount} aktor
                </span>
              </div>
              <div className="w-full sm:w-44">
                <Select
                  options={actionOptions}
                  value={detailActionFilter}
                  onChange={(val) => {
                    setDetailActionFilter((val as 'CREATE' | 'UPDATE' | 'DELETE' | '') ?? '');
                    setDayPage(1);
                  }}
                  ariaLabel={t.auditLogs.colAction}
                  placeholder={t.auditLogs.allActions}
                />
              </div>
            </div>

            {isLoadingDay ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : dayLogs.length === 0 ? (
              <p className="rounded-xl border border-border bg-surface/40 p-4 text-center text-xs text-neutral/70">
                Tidak ada aktivitas yang cocok pada tanggal ini.
              </p>
            ) : (
              <div className="max-h-[58vh] space-y-2.5 overflow-y-auto pr-1">
                {dayLogs.map((log) => {
                  const badgeStyle = getActionBadge(log.action);
                  const isExpanded = Boolean(expandedLogIds[log.id]);
                  const hasChanges = log.changes.length > 0;

                  return (
                    <div
                      key={log.id}
                      className="rounded-xl border border-border bg-white p-3.5 transition-colors hover:bg-surface/30"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral/80 tabular-nums">
                              {formatEpochTimeOnly(log.createdAt)}
                            </span>
                            <Badge variant={badgeStyle.variant} className={badgeStyle.className}>
                              {log.action}
                            </Badge>
                            <span className="text-xs font-bold text-neutral">
                              {log.actorUsername}
                            </span>
                            {log.actorRoles.map((r) => (
                              <Badge key={r} variant="neutral">
                                {r}
                              </Badge>
                            ))}
                          </div>
                          <p className="text-xs font-semibold text-neutral">
                            {log.summary || log.module}
                          </p>
                          <p className="font-mono text-[11px] text-neutral/60">
                            {log.module} &middot; {log.method} {log.path}
                            {log.targetId ? ` · #${log.targetId}` : ''}
                          </p>
                        </div>

                        {hasChanges ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpandLog(log.id)}
                            className="h-8 shrink-0 gap-1 self-start text-xs text-primary"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{log.changes.length} perubahan</span>
                          </Button>
                        ) : null}
                      </div>

                      {hasChanges && isExpanded ? (
                        <div className="mt-2.5 space-y-1.5 border-t border-border/70 pt-2.5">
                          {log.changes.map((c, idx) => (
                            <div
                              key={`${log.id}-${c.field}-${idx}`}
                              className="flex flex-wrap items-center gap-2 rounded-lg border border-border/70 bg-surface/40 px-2.5 py-1.5 font-mono text-[11px]"
                            >
                              <span className="font-semibold text-neutral">{c.field}:</span>
                              <span className="rounded bg-danger/10 px-1.5 py-0.5 text-danger">
                                {t.auditLogs.fromLabel}: {formatDiffVal(c.from)}
                              </span>
                              <span className="text-neutral/50">→</span>
                              <span className="rounded bg-tertiary/15 px-1.5 py-0.5 text-primary">
                                {t.auditLogs.toLabel}: {formatDiffVal(c.to)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {dayTotalPages > 1 ? (
              <div className="border-t border-border pt-2">
                <Pagination
                  page={dayPage}
                  totalPages={dayTotalPages}
                  total={dayTotal}
                  limit={5}
                  summaryText={`${(dayPage - 1) * 20 + 1}–${Math.min(dayPage * 20, dayTotal)} / ${dayTotal}`}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setDayPage}
                />
              </div>
            ) : null}

            <div className="flex justify-end border-t border-border pt-3">
              <Button variant="ghost" onClick={() => setSelectedDay(null)}>
                Tutup
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}
