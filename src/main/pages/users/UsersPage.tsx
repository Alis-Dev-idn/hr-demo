import { Eye, KeyRound, Plus, Users } from 'lucide-react';
import { formatEpochDate } from '../../utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Select, Skeleton, Switch } from '../../components/atoms';
import { AlertBanner, EmptyState, PageHeader, Pagination, QuotaMeter, SearchInput } from '../../components/molecules';
import { ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { listPermissionsApi, listRolesApi } from '../../features/roles/roles.api';
import type { PermissionDto, RoleDto } from '../../features/roles/roles.schema';
import { UserPermissionModal } from '../../features/users/UserPermissionModal';
import { listUsersApi, updateUserApi } from '../../features/users/users.api';
import type { PaginationMeta, UserDto } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, syncUrlSearchParams } from '../../lib/navigation';
import { useFeedback } from '../../lib/toast';
import { hasPermission, isActualSuperAdmin, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { useMobileFilterDraft } from '../../lib/use-mobile-filter-draft';

const PAGE_LIMIT = 5;

export function UsersPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, refreshUser } = useAuth();

  const initialSearch = searchParams.get('search') ?? '';
  const [items, setItems] = useState<UserDto[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [filterRole, setFilterRole] = useState(searchParams.get('role') ?? '');
  const [filterStatus, setFilterStatus] = useState<'' | 'true' | 'false'>(
    (searchParams.get('status') as '' | 'true' | 'false') || '',
  );
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get('page')) || 1));

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [editingPermUser, setEditingPermUser] = useState<UserDto | null>(null);

  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorIsActualSuperAdmin = isActualSuperAdmin(user);
  const saasMode = !isStandaloneMode(user);
  const actorQuotaInfo = saasMode && !actorIsSuperAdmin ? (user?.quotaInfo ?? null) : null;
  const isQuotaFull = Boolean(actorQuotaInfo?.isExceeded);
  const showQuotaColumn = saasMode && actorIsActualSuperAdmin;
  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.UPDATE);

  const handleToggleUserActive = async (item: UserDto) => {
    if (!canUpdate) return;
    try {
      await updateUserApi(item.idUser, { isActive: !item.isActive });
      setFeedback({ variant: 'success', message: t.users.updateSuccess });
      await loadData();
      void refreshUser();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  useEffect(() => {
    document.title = t.users.pageTitle;
  }, [t.users.pageTitle]);

  useEffect(() => {
    const state = location.state as { feedback?: { variant: 'success' | 'error'; message: string } } | null;
    if (state?.feedback) {
      setFeedback(state.feedback);
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.pathname, location.search, location.state, navigate, setFeedback]);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);

  return () => window.clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    syncUrlSearchParams(searchParams, setSearchParams, {
      search: debouncedSearch,
      role: filterRole,
      status: filterStatus,
      page,
    });
  }, [debouncedSearch, filterRole, filterStatus, page, searchParams, setSearchParams]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const usersRes = await listUsersApi({
        page,
        limit: PAGE_LIMIT,
        search: debouncedSearch,
        idRole: filterRole || undefined,
        isActive: filterStatus || undefined,
        topLevel: saasMode && actorIsActualSuperAdmin ? true : undefined,
      });
      setItems(usersRes.items);
      setPagination(usersRes.pagination);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    debouncedSearch,
    filterRole,
    filterStatus,
    actorIsActualSuperAdmin,
    saasMode,
    t.errors.unexpected,
    t.errors.network,
  ]);

  const ensureRolesLoaded = useCallback(async () => {
    if (roles.length > 0) return;
    try {
      const rolesRes = await listRolesApi();
      setRoles(rolesRes);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    }
  }, [roles.length, t.errors.unexpected, t.errors.network]);

  const ensurePermissionsLoaded = useCallback(async () => {
    if (permissions.length > 0) return;
    try {
      const permsRes = await listPermissionsApi();
      setPermissions(permsRes);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    }
  }, [permissions.length, setFeedback, t.errors.unexpected, t.errors.network]);

  const openCreateUserForm = useCallback(() => {
    navigate('/users/new');
  }, [navigate]);

  const openUserPermissionModal = useCallback(
    (target: UserDto) => {
      setEditingPermUser(target);
      void ensureRolesLoaded();
      void ensurePermissionsLoaded();
    },
    [ensurePermissionsLoaded, ensureRolesLoaded],
  );

  const editingPermRolePermissions = useMemo(() => {
    if (!editingPermUser) return [];
    const roleId =
      typeof editingPermUser.idRole === 'object' && editingPermUser.idRole !== null
        ? (editingPermUser.idRole._id ?? editingPermUser.idRole.id)
        : editingPermUser.idRole;
    return roles.find((r) => r.id === roleId)?.permission ?? [];
  }, [editingPermUser, roles]);

  const roleFilterOptions = useMemo(() => {
    if (roles.length > 0) {
      return roles.map((r) => ({ value: r.id, label: r.name }));
    }
    const seen = new Map<string, string>();
    for (const item of items) {
      if (typeof item.idRole === 'object' && item.idRole !== null) {
        const id = item.idRole._id ?? item.idRole.id;
        if (id && !seen.has(id)) {
          seen.set(id, item.idRole.name);
        }
      }
    }
    return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
  }, [items, roles]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const getRoleName = (idRole: UserDto['idRole']): string => {
    if (typeof idRole === 'object' && idRole !== null) {
      return idRole.name;
    }
    const found = roles.find((r) => r.id === idRole);
    return found?.name ?? idRole;
  };

    const formatDate = (timestamp?: number) => formatEpochDate(timestamp, locale, false);

  const fromIdx = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const toIdx = Math.min(pagination.page * pagination.limit, pagination.total);
  const paginationSummary = t.users.paginationSummary
    .replace('{from}', String(fromIdx))
    .replace('{to}', String(toIdx))
    .replace('{total}', String(pagination.total));

  const hasActiveFilter = Boolean(search || filterRole || filterStatus);

  const appliedUserFilters = useMemo(
    () => ({ filterRole, filterStatus }),
    [filterRole, filterStatus]
  );

  const {
    draft: draftUserFilters,
    setDraft: setDraftUserFilters,
    openMobileFilters,
    applyMobileFilters,
  } = useMobileFilterDraft(appliedUserFilters, (next) => {
    setFilterRole(next.filterRole);
    setFilterStatus(next.filterStatus);
    setPage(1);
  });

  const activeUserFilterCount = (filterRole ? 1 : 0) + (filterStatus ? 1 : 0);

  const resetUserFilters = () => {
    setSearch('');
    setFilterRole('');
    setFilterStatus('');
    setPage(1);
  };

  const renderQuotaCell = (item: UserDto) => {
    if (!showQuotaColumn) return null;
    const renderQuotaBadge = (
      info: { isExceeded: boolean; limit: number | null; used: number },
      label: string,
      variant: 'tertiary' | 'primary',
    ) => (
      <Badge
        variant={info.isExceeded ? 'secondary' : variant}
        className={`tabular-nums ${
          info.isExceeded ? '!bg-danger/10 !text-danger !border-danger/25' : ''
        }`}
      >
        {label}: {info.limit === null ? `${info.used}/∞` : `${info.used}/${info.limit}`}
      </Badge>
    );

    return (
      <td className="px-6 py-4">
        {item.quotaInfo || item.employeeQuotaInfo ? (
          <div className="flex flex-wrap gap-1.5">
            {item.quotaInfo ? renderQuotaBadge(item.quotaInfo, 'User', 'tertiary') : null}
            {item.employeeQuotaInfo
              ? renderQuotaBadge(item.employeeQuotaInfo, t.nav.employeesGroup, 'primary')
              : null}
          </div>
        ) : (
          <span className="text-xs text-neutral/40">—</span>
        )}
      </td>
    );
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.users.title}
          subtitle={t.users.subtitle}
          action={
            canCreate ? (
              <Button
                onClick={openCreateUserForm}
                disabled={isQuotaFull}
                title={
                  isQuotaFull && actorQuotaInfo
                    ? t.users.quotaFull
                        .replace('{used}', String(actorQuotaInfo.used))
                        .replace('{max}', String(actorQuotaInfo.limit ?? 0))
                    : undefined
                }
                className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{t.users.addUser}</span>
              </Button>
            ) : null
          }
        />

        {actorQuotaInfo ? (
          <QuotaMeter
            quotaInfo={actorQuotaInfo}
            variant="banner"
            hideUnlimitedLabel
            className="animate-card-enter"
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
          <ResponsiveFilterBar
            activeFilterCount={activeUserFilterCount}
            onOpenMobileFilters={openMobileFilters}
            onApplyMobileFilters={applyMobileFilters}
            onResetFilters={resetUserFilters}
            modalTitle="Filter Akun User"
            search={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={t.users.searchPlaceholder}
                clearLabel={t.common.clear}
              />
            }
            renderFilters={() => (
              <>
                <Select
                  value={draftUserFilters.filterRole}
                  onChange={(val) =>
                    setDraftUserFilters((prev) => ({ ...prev, filterRole: val }))
                  }
                  ariaLabel={t.users.colRole}
                  isSearchable
                  options={[
                    { value: '', label: t.users.filterRole },
                    ...roleFilterOptions,
                  ]}
                  className="w-full"
                />
                <Select
                  value={draftUserFilters.filterStatus}
                  onChange={(val) =>
                    setDraftUserFilters((prev) => ({
                      ...prev,
                      filterStatus: val as '' | 'true' | 'false',
                    }))
                  }
                  ariaLabel={t.users.colStatus}
                  options={[
                    { value: '', label: t.users.filterStatus },
                    { value: 'true', label: t.common.active },
                    { value: 'false', label: t.common.inactive },
                  ]}
                  className="w-full"
                />
              </>
            )}
          />

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4, 5].map((row) => (
                <Skeleton key={row} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title={t.users.emptyTitle}
                description={t.users.emptyDesc}
                action={
                  hasActiveFilter ? (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSearch('');
                        setFilterRole('');
                        setFilterStatus('');
                        setPage(1);
                      }}
                    >
                      {t.users.resetFilter}
                    </Button>
                  ) : null
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      <th className="px-6 py-3.5">{t.users.colUser}</th>
                      <th className="px-6 py-3.5">{t.users.colRole}</th>
                      {showQuotaColumn ? (
                        <th className="px-6 py-3.5">{t.users.colQuota}</th>
                      ) : null}
                      <th className="px-6 py-3.5">{t.users.colStatus}</th>
                      <th className="px-6 py-3.5">{t.users.colUpdated}</th>
                      <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {items.map((item) => {
                      const roleName = getRoleName(item.idRole);
                      const targetIsSuperAdmin = roleName.trim().toLowerCase() === 'superadmin';
                      const subCount = item.subordinatesCount ?? 0;

  return (
                        <tr key={item.idUser} className="transition-colors hover:bg-surface/40">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold uppercase text-primary">
                                {item.username.slice(0, 2)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-neutral">
                                  @{item.username}
                                </p>
                                <p className="truncate text-xs text-neutral/60">
                                  {item.email ?? t.users.noEmail}
                                </p>
                              </div>
                            </div>
                          </td>
                          {renderQuotaCell(item)}
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={targetIsSuperAdmin ? 'secondary' : 'primary'}>
                                {roleName}
                              </Badge>
                              {saasMode && actorIsActualSuperAdmin && !targetIsSuperAdmin ? (
                                <Badge variant={item.isTenantAdmin || item.isAdmin ? 'tertiary' : 'neutral'}>
                                  {item.isTenantAdmin || item.isAdmin ? 'Admin Tenant' : 'Non-Admin'}
                                </Badge>
                              ) : null}
                              {item.isSystemDefault ? (
                                <Badge variant="secondary">Admin Bawaan</Badge>
                              ) : null}
                              {actorIsSuperAdmin && subCount > 0 ? (
                                <Badge variant="neutral" className="tabular-nums">
                                  <Users className="h-3 w-3" aria-hidden="true" />
                                  {t.users.subordinatesCount.replace('{count}', String(subCount))}
                                </Badge>
                              ) : null}
                              {item.customPermissions.length > 0 ? (
                                <Badge variant="tertiary" className="tabular-nums">
                                  {t.users.customPermsBadge.replace(
                                    '{count}',
                                    String(item.customPermissions.length),
                                  )}
                                </Badge>
                              ) : null}
                            </div>
                          </td>
                          {renderQuotaCell(item)}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              {canUpdate ? (
                                <Switch
                                  id={`user-status-${item.idUser}`}
                                  checked={item.isActive}
                                  disabled={
                                    item.idUser === user?.id ||
                                    Boolean(item.isSystemDefault) ||
                                    (targetIsSuperAdmin && !actorIsSuperAdmin)
                                  }
                                  onChange={() => void handleToggleUserActive(item)}
                                />
                              ) : null}
                              <Badge variant={item.isActive ? 'tertiary' : 'neutral'}>
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    item.isActive ? 'bg-tertiary' : 'bg-neutral/40'
                                  }`}
                                  aria-hidden="true"
                                />
                                {item.isActive ? t.common.active : t.common.inactive}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-neutral/65 tabular-nums">
                            {formatDate(item.updatedAt ?? item.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              {canUpdate && !targetIsSuperAdmin && item.idUser !== user?.id && !item.isSystemDefault ? (
                                <Button
                                  variant="ghost"
                                  onClick={() => openUserPermissionModal(item)}
                                  title="Atur Akses Custom"
                                  aria-label={`Atur Akses Custom ${item.username}`}
                                  className="h-8 w-8 p-0 text-secondary hover:bg-secondary/10"
                                >
                                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              ) : null}
                              <Button
                                variant="ghost"
                                onClick={() =>
                                  navigate(`/users/${item.idUser}`, {
                                    state: buildReturnState(location),
                                  })
                                }
                                title={t.users.detailAction}
                                aria-label={`${t.users.detailAction} ${item.username}`}
                                className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="divide-y divide-border md:hidden">
                {items.map((item) => {
                  const roleName = getRoleName(item.idRole);
                  const targetIsSuperAdmin = roleName.trim().toLowerCase() === 'superadmin';
                  const subCount = item.subordinatesCount ?? 0;

  return (
                    <div key={item.idUser} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-neutral">@{item.username}</p>
                          <p className="truncate text-xs text-neutral/60">
                            {item.email ?? t.users.noEmail}
                          </p>
                        </div>
                        <Badge variant={item.isActive ? 'tertiary' : 'neutral'}>
                          {item.isActive ? t.common.active : t.common.inactive}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={targetIsSuperAdmin ? 'secondary' : 'primary'}>
                            {roleName}
                          </Badge>
                          {saasMode && actorIsActualSuperAdmin && !targetIsSuperAdmin ? (
                            <Badge variant={item.isTenantAdmin || item.isAdmin ? 'tertiary' : 'neutral'}>
                              {item.isTenantAdmin || item.isAdmin ? 'Admin Tenant' : 'Non-Admin'}
                            </Badge>
                          ) : null}
                          {item.isSystemDefault ? (
                            <Badge variant="secondary">Admin Bawaan</Badge>
                          ) : null}
                          {showQuotaColumn && item.quotaInfo ? (
                            <Badge
                              variant={item.quotaInfo.isExceeded ? 'secondary' : 'tertiary'}
                              className={`tabular-nums ${
                                item.quotaInfo.isExceeded
                                  ? '!bg-danger/10 !text-danger !border-danger/25'
                                  : ''
                              }`}
                            >
                              {item.quotaInfo.limit === null
                                ? `${item.quotaInfo.used} / ∞`
                                : `${item.quotaInfo.used} / ${item.quotaInfo.limit}`}
                            </Badge>
                          ) : null}
                          {actorIsSuperAdmin && subCount > 0 ? (
                            <Badge variant="neutral" className="tabular-nums">
                              <Users className="h-3 w-3" aria-hidden="true" />
                              {t.users.subordinatesCount.replace('{count}', String(subCount))}
                            </Badge>
                          ) : null}
                          {item.customPermissions.length > 0 ? (
                            <Badge variant="tertiary" className="tabular-nums">
                              {t.users.customPermsBadge.replace(
                                '{count}',
                                String(item.customPermissions.length),
                              )}
                            </Badge>
                          ) : null}
                        </div>
                        <div className="inline-flex items-center gap-1">
                          {canUpdate && !targetIsSuperAdmin && item.idUser !== user?.id && !item.isSystemDefault ? (
                            <Button
                              variant="ghost"
                              onClick={() => openUserPermissionModal(item)}
                              title="Atur Akses Custom"
                              aria-label={`Atur Akses Custom ${item.username}`}
                              className="h-8 w-8 p-0 text-secondary hover:bg-secondary/10"
                            >
                              <KeyRound className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            onClick={() =>
                              navigate(`/users/${item.idUser}`, {
                                state: buildReturnState(location),
                              })
                            }
                            title={t.users.detailAction}
                            aria-label={`${t.users.detailAction} ${item.username}`}
                            className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                summaryText={paginationSummary}
                prevLabel={t.common.previous}
                nextLabel={t.common.next}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      </div>

      <UserPermissionModal
        isOpen={Boolean(editingPermUser)}
        targetUser={editingPermUser}
        roleName={editingPermUser ? getRoleName(editingPermUser.idRole) : '-'}
        rolePermissions={editingPermRolePermissions}
        permissions={permissions}
        onClose={() => setEditingPermUser(null)}
        onSuccess={(message) => {
          setFeedback({ variant: 'success', message });
          void loadData();
          void refreshUser();
        }}
      />
    </DashboardLayout>
  );
}
