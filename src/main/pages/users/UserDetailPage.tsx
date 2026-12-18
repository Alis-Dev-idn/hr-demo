import { ArrowLeft, Ban, Eye, KeyRound, Pencil, Save, Trash2, Users } from 'lucide-react';
import { formatEpochDate } from '../../utils';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, Input, Select, Skeleton, Switch } from '../../components/atoms';
import { AlertBanner, EmptyState, FormField, PageHeader, Pagination, QuotaMeter, SearchInput } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { listPermissionsApi, listRolesApi } from '../../features/roles/roles.api';
import type { PermissionDto, RoleDto } from '../../features/roles/roles.schema';
import { UserFormModal } from '../../features/users/UserFormModal';
import { UserPermissionModal } from '../../features/users/UserPermissionModal';
import {
  deactivateUserApi,
  getUserByIdApi,
  getUserFeatureFlagsApi,
  getUserPermanentDeleteImpactApi,
  listUsersApi,
  permanentDeleteUserApi,
  updateUserApi,
  updateUserFeatureFlagsApi,
  type PermanentDeleteImpactDto,
  type UserFeatureFlagsDto,
} from '../../features/users/users.api';
import type { PaginationMeta, UserDto } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, getReturnState } from '../../lib/navigation';
import { useFeedback } from '../../lib/toast';
import { hasPermission, isActualSuperAdmin, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';

const PAGE_LIMIT = 5;

function getRoleName(idRole: UserDto['idRole']): string {
  if (typeof idRole === 'string') return idRole;
  return idRole.name;
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { returnTo, backLabel, parentReturnTo } = getReturnState(location.state, '/users');
  const { t, locale } = useI18n();
  const { user, logout, refreshUser } = useAuth();

  const [detailUser, setDetailUser] = useState<UserDto | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [featureFlags, setFeatureFlags] = useState<UserFeatureFlagsDto | null>(null);
  const [isSavingFlags, setIsSavingFlags] = useState(false);
  const [confirmSaveFlagsOpen, setConfirmSaveFlagsOpen] = useState(false);

  const [subordinates, setSubordinates] = useState<UserDto[]>([]);
  const [subPagination, setSubPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [subSearch, setSubSearch] = useState('');
  const [debouncedSubSearch, setDebouncedSubSearch] = useState('');
  const [subStatus, setSubStatus] = useState<'' | 'true' | 'false'>('');
  const [subPage, setSubPage] = useState(1);
  const [isSubLoading, setIsSubLoading] = useState(false);

  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);
  const [feedback, setFeedback] = useFeedback();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPermOpen, setIsPermOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [permanentDeleteImpact, setPermanentDeleteImpact] = useState<PermanentDeleteImpactDto | null>(null);
  const [isLoadingDeleteImpact, setIsLoadingDeleteImpact] = useState(false);
  const [isPermanentStep1Open, setIsPermanentStep1Open] = useState(false);
  const [isPermanentStep2Open, setIsPermanentStep2Open] = useState(false);
  const [permanentConfirmText, setPermanentConfirmText] = useState('');
  const [isPermanentDeleting, setIsPermanentDeleting] = useState(false);

  const [isEditingQuota, setIsEditingQuota] = useState(false);
  const [quotaUnlimited, setQuotaUnlimited] = useState(true);
  const [quotaValue, setQuotaValue] = useState('10');
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [empQuotaUnlimited, setEmpQuotaUnlimited] = useState(true);
  const [empQuotaValue, setEmpQuotaValue] = useState('10');
  const [empQuotaError, setEmpQuotaError] = useState<string | null>(null);
  const [isSavingQuota, setIsSavingQuota] = useState(false);

  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorIsActualSuperAdmin = isActualSuperAdmin(user);
  const saasMode = !isStandaloneMode(user);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = detailUser
      ? `@${detailUser.username} · ${t.users.detailTitle}`
      : t.users.detailTitle;
  }, [detailUser, t.users.detailTitle]);

  useEffect(() => {
    setSubPage(1);
    setSubSearch('');
    setDebouncedSubSearch('');
    setSubStatus('');
    setFeedback(null);
  }, [id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSubSearch(subSearch);
      setSubPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [subSearch]);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setIsDetailLoading(true);
    setDetailError(null);
    try {
      const data = await getUserByIdApi(id);
      setDetailUser(data);
    } catch (error) {
      setDetailError(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDetailLoading(false);
    }
  }, [id, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const roleName = detailUser ? getRoleName(detailUser.idRole) : '';
  const isTargetTenantRoot = Boolean(
    detailUser &&
      roleName.trim().toLowerCase() !== 'superadmin' &&
      (Boolean(detailUser.isTenantAdmin || detailUser.isAdmin) ||
        roleName.trim().toLowerCase() === 'admin' ||
        detailUser.quotaInfo !== null),
  );
  const canManageAdminFeatureFlags = actorIsActualSuperAdmin && saasMode && isTargetTenantRoot;

  useEffect(() => {
    if (!canManageAdminFeatureFlags || !detailUser) {
      setFeatureFlags(null);
      return;
    }
    let cancelled = false;
    void getUserFeatureFlagsApi(detailUser.idUser)
      .then((flags) => {
        if (!cancelled) setFeatureFlags(flags);
      })
      .catch(() => {
        if (!cancelled) setFeatureFlags(null);
      });
    return () => {
      cancelled = true;
    };
  }, [canManageAdminFeatureFlags, detailUser]);
  const normalizedRole = roleName.trim().toLowerCase();
  const isViewingOtherAsSuperAdmin = Boolean(
    actorIsSuperAdmin && detailUser && detailUser.idUser !== user?.id,
  );
  const hasSubordinateSection = Boolean(
    detailUser &&
      !isViewingOtherAsSuperAdmin &&
      (Boolean(detailUser.isTenantAdmin || detailUser.isAdmin) ||
        normalizedRole === 'admin' ||
        normalizedRole === 'superadmin' ||
        Boolean(detailUser.quotaInfo) ||
        (detailUser.subordinatesCount ?? 0) > 0),
  );

  const loadSubordinates = useCallback(async () => {
    if (!id || !hasSubordinateSection) return;
    setIsSubLoading(true);
    try {
      const res = await listUsersApi({
        page: subPage,
        limit: PAGE_LIMIT,
        search: debouncedSubSearch,
        isActive: subStatus || undefined,
        createdBy: id,
      });
      setSubordinates(res.items);
      setSubPagination(res.pagination);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSubLoading(false);
    }
  }, [
    id,
    hasSubordinateSection,
    subPage,
    debouncedSubSearch,
    subStatus,
    t.errors.unexpected,
    t.errors.network,
  ]);

  useEffect(() => {
    void loadSubordinates();
  }, [loadSubordinates]);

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
  }, [permissions.length, t.errors.unexpected, t.errors.network]);

  const handleConfirmDeactivate = async () => {
    if (!detailUser) return;
    setIsDeactivating(true);
    try {
      await deactivateUserApi(detailUser.idUser);
      setFeedback({ variant: 'success', message: t.users.deactivateSuccess });
      setIsDeactivateOpen(false);
      await loadDetail();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
      setIsDeactivateOpen(false);
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleOpenPermanentDelete = async () => {
    if (!detailUser) return;
    setIsLoadingDeleteImpact(true);
    try {
      const impact = await getUserPermanentDeleteImpactApi(detailUser.idUser);
      setPermanentDeleteImpact(impact);
      setPermanentConfirmText('');
      setIsPermanentStep1Open(true);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsLoadingDeleteImpact(false);
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!detailUser || permanentConfirmText.trim() !== detailUser.username) return;
    setIsPermanentDeleting(true);
    try {
      const res = await permanentDeleteUserApi(detailUser.idUser);
      setIsPermanentStep2Open(false);
      navigate(returnTo, {
        state: {
          ...(parentReturnTo ? { returnTo: parentReturnTo } : {}),
          feedback: {
            variant: 'success',
            message: res.message || `User @${detailUser.username} berhasil dihapus permanen.`,
          },
        },
      });
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
      setIsPermanentStep2Open(false);
    } finally {
      setIsPermanentDeleting(false);
    }
  };

    const formatDate = (epoch?: number) => formatEpochDate(epoch, locale, true);

  const targetIsSuperAdmin = normalizedRole === 'superadmin';
  const showQuotaCard = saasMode && actorIsActualSuperAdmin && !targetIsSuperAdmin && Boolean(detailUser?.quotaInfo);
  const isSelf = user?.id === detailUser?.idUser;
  const isProtectedDefaultAdmin = Boolean(detailUser?.isSystemDefault) && !isSelf;
  const disableEdit = (targetIsSuperAdmin && !actorIsSuperAdmin) || isProtectedDefaultAdmin;
  const disablePermanentDelete =
    isSelf ||
    Boolean(detailUser?.isSystemDefault) ||
    (targetIsSuperAdmin && !actorIsSuperAdmin);
  const disableDeactivate = !detailUser?.isActive || disablePermanentDelete;

  const fromIdx =
    subPagination.total === 0 ? 0 : (subPagination.page - 1) * subPagination.limit + 1;
  const toIdx = Math.min(subPagination.page * subPagination.limit, subPagination.total);
  const paginationSummary = t.users.paginationSummary
    .replace('{from}', String(fromIdx))
    .replace('{to}', String(toIdx))
    .replace('{total}', String(subPagination.total));

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="space-y-6">
        <div>
          <Button
            variant="ghost"
            onClick={() =>
              navigate(
                returnTo,
                parentReturnTo ? { state: { returnTo: parentReturnTo } } : undefined,
              )
            }
            className="mb-3 -ml-2 h-9 px-3 text-xs"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel || t.users.backToList}</span>
          </Button>

          <PageHeader
            title={detailUser ? `@${detailUser.username}` : t.users.detailTitle}
            subtitle={t.users.detailSubtitle}
            action={
              detailUser ? (
                <div className="flex flex-wrap items-center gap-2">
                  {canUpdate ? (
                    <>
                      <Button
                        variant="secondary"
                        disabled={targetIsSuperAdmin || disableEdit}
                        title={
                          targetIsSuperAdmin
                            ? t.users.superAdminProtected
                            : t.users.customPermsAction
                        }
                        onClick={() => {
                          setIsPermOpen(true);
                          void ensurePermissionsLoaded();
                        }}
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>{t.users.customPermsAction}</span>
                      </Button>
                      <Button
                        variant="primary"
                        disabled={disableEdit}
                        title={disableEdit ? t.users.superAdminProtected : t.common.edit}
                        onClick={() => {
                          setIsFormOpen(true);
                          void ensureRolesLoaded();
                        }}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>{t.common.edit}</span>
                      </Button>
                    </>
                  ) : null}
                  {canDelete ? (
                    <>
                      <Button
                        variant="secondary"
                        disabled={disableDeactivate}
                        onClick={() => setIsDeactivateOpen(true)}
                      >
                        <Ban className="h-4 w-4" aria-hidden="true" />
                        <span>{t.users.deactivateConfirm}</span>
                      </Button>
                      <Button
                        variant="danger"
                        disabled={disablePermanentDelete || isLoadingDeleteImpact}
                        isLoading={isLoadingDeleteImpact}
                        onClick={() => void handleOpenPermanentDelete()}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Hapus Permanen</span>
                      </Button>
                    </>
                  ) : null}
                </div>
              ) : null
            }
          />
        </div>

        {feedback ? (
          <AlertBanner variant={feedback.variant} message={feedback.message} />
        ) : null}

        {isDetailLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : detailError || !detailUser ? (
          <AlertBanner
            variant="error"
            message={detailError ?? t.errors.unexpected}
          />
        ) : (
          <>
            <Card className="animate-card-enter p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold uppercase text-primary">
                    {detailUser.username.slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-neutral">
                      @{detailUser.username}
                    </h2>
                    <p className="text-sm text-neutral/65">
                      {detailUser.email ?? t.users.noEmail}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={targetIsSuperAdmin ? 'secondary' : 'primary'}>
                    {roleName}
                  </Badge>
                  {saasMode && actorIsActualSuperAdmin && !targetIsSuperAdmin ? (
                    <Badge variant={detailUser.isTenantAdmin || detailUser.isAdmin ? 'tertiary' : 'neutral'}>
                      {detailUser.isTenantAdmin || detailUser.isAdmin ? 'Admin Tenant' : 'Non-Admin'}
                    </Badge>
                  ) : null}
                  {detailUser.isSystemDefault ? (
                    <Badge variant="secondary">Admin Bawaan</Badge>
                  ) : null}
                  <Badge variant={detailUser.isActive ? 'tertiary' : 'neutral'}>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        detailUser.isActive ? 'bg-tertiary' : 'bg-neutral/40'
                      }`}
                      aria-hidden="true"
                    />
                    {detailUser.isActive ? t.common.active : t.common.inactive}
                  </Badge>
                  {detailUser.customPermissions.length > 0 ? (
                    <Badge variant="tertiary" className="tabular-nums">
                      {t.users.customPermsBadge.replace(
                        '{count}',
                        String(detailUser.customPermissions.length),
                      )}
                    </Badge>
                  ) : null}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-neutral/55">
                    {t.users.createdByLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-neutral">
                    {typeof detailUser.createdBy === 'object' && detailUser.createdBy !== null
                      ? `@${detailUser.createdBy.username}`
                      : typeof detailUser.createdBy === 'string' && detailUser.createdBy !== 'system'
                        ? detailUser.createdBy
                        : t.users.systemRoot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-neutral/55">
                    {t.users.colUpdated}
                  </dt>
                  <dd className="mt-1 font-medium text-neutral tabular-nums">
                    {formatDate(detailUser.updatedAt ?? detailUser.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-neutral/55">
                    {t.users.subordinatesTitle}
                  </dt>
                  <dd className="mt-1 font-medium text-neutral tabular-nums">
                    {t.users.subordinatesCount.replace(
                      '{count}',
                      String(detailUser.subordinatesCount ?? 0),
                    )}
                  </dd>
                </div>
              </dl>
            </Card>

            {showQuotaCard && detailUser.quotaInfo ? (
              <Card className="animate-card-enter space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-bold text-neutral">
                    {t.users.quotaCardTitle}
                  </h2>
                  {canUpdate && !isEditingQuota ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const existing = detailUser.quotaInfo?.limit ?? null;
                        setQuotaUnlimited(existing === null);
                        setQuotaValue(existing === null ? '10' : String(existing));
                        setQuotaError(null);
                        const existingEmp = detailUser.employeeQuotaInfo?.limit ?? null;
                        setEmpQuotaUnlimited(existingEmp === null);
                        setEmpQuotaValue(existingEmp === null ? '10' : String(existingEmp));
                        setEmpQuotaError(null);
                        setIsEditingQuota(true);
                      }}
                      className="h-9 px-3 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.users.quotaUpdateAction}</span>
                    </Button>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="space-y-3 rounded-xl border border-border bg-surface/25 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral/70">
                      {t.users.quotaTitle}
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                          {t.users.quotaUsedLabel}
                        </p>
                        <p className="mt-1 font-display text-lg font-bold text-neutral tabular-nums">
                          {detailUser.quotaInfo.used}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                          {t.users.quotaMaxLabel}
                        </p>
                        <p className="mt-1 font-display text-lg font-bold text-neutral tabular-nums">
                          {detailUser.quotaInfo.limit === null ? '∞' : detailUser.quotaInfo.limit}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                          {t.users.quotaRemainLabel}
                        </p>
                        <p className="mt-1 font-display text-lg font-bold text-primary tabular-nums">
                          {detailUser.quotaInfo.remaining === null ? '∞' : detailUser.quotaInfo.remaining}
                        </p>
                      </div>
                    </div>
                    <QuotaMeter quotaInfo={detailUser.quotaInfo} variant="compact" />
                  </div>

                  {detailUser.employeeQuotaInfo ? (
                    <div className="space-y-3 rounded-xl border border-border bg-surface/25 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-neutral/70">
                        {t.users.empQuotaCardTitle}
                      </p>
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                            {t.users.quotaUsedLabel}
                          </p>
                          <p className="mt-1 font-display text-lg font-bold text-neutral tabular-nums">
                            {detailUser.employeeQuotaInfo.used}
                          </p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                            {t.users.quotaMaxLabel}
                          </p>
                          <p className="mt-1 font-display text-lg font-bold text-neutral tabular-nums">
                            {detailUser.employeeQuotaInfo.limit === null
                              ? '∞'
                              : detailUser.employeeQuotaInfo.limit}
                          </p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface/40 p-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-neutral/55">
                            {t.users.quotaRemainLabel}
                          </p>
                          <p className="mt-1 font-display text-lg font-bold text-primary tabular-nums">
                            {detailUser.employeeQuotaInfo.remaining === null
                              ? '∞'
                              : detailUser.employeeQuotaInfo.remaining}
                          </p>
                        </div>
                      </div>
                      <QuotaMeter
                        quotaInfo={detailUser.employeeQuotaInfo}
                        variant="compact"
                        title={t.users.empQuotaTitle}
                        hint={t.users.empQuotaActiveOnlyHint}
                        fullMessage={t.users.empQuotaFull}
                        exceededMessage={t.users.empQuotaExceeded}
                      />
                    </div>
                  ) : null}
                </div>

                {isEditingQuota ? (
                  <div className="animate-card-enter space-y-4 rounded-xl border border-border bg-surface/50 p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-3">
                        <Switch
                          id="detail-quota-unlimited"
                          checked={quotaUnlimited}
                          onChange={setQuotaUnlimited}
                          disabled={isSavingQuota}
                          label={t.users.quotaUnlimitedToggle}
                        />
                        {!quotaUnlimited ? (
                          <FormField
                            id="detail-quota-value"
                            label={t.users.quotaFieldLabel}
                            hint={t.users.quotaHint}
                            error={quotaError ?? undefined}
                          >
                            <Input
                              id="detail-quota-value"
                              type="number"
                              min={0}
                              step={1}
                              value={quotaValue}
                              onChange={(e) => setQuotaValue(e.target.value)}
                              hasError={Boolean(quotaError)}
                              disabled={isSavingQuota}
                              className="max-w-xs tabular-nums"
                            />
                          </FormField>
                        ) : null}
                      </div>

                      <div className="space-y-3">
                        <Switch
                          id="detail-emp-quota-unlimited"
                          checked={empQuotaUnlimited}
                          onChange={setEmpQuotaUnlimited}
                          disabled={isSavingQuota}
                          label={t.users.empQuotaUnlimitedToggle}
                        />
                        {!empQuotaUnlimited ? (
                          <FormField
                            id="detail-emp-quota-value"
                            label={t.users.empQuotaFieldLabel}
                            hint={t.users.empQuotaHint}
                            error={empQuotaError ?? undefined}
                          >
                            <Input
                              id="detail-emp-quota-value"
                              type="number"
                              min={0}
                              step={1}
                              value={empQuotaValue}
                              onChange={(e) => setEmpQuotaValue(e.target.value)}
                              hasError={Boolean(empQuotaError)}
                              disabled={isSavingQuota}
                              className="max-w-xs tabular-nums"
                            />
                          </FormField>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => setIsEditingQuota(false)}
                        disabled={isSavingQuota}
                        className="h-9 px-3 text-xs"
                      >
                        {t.common.cancel}
                      </Button>
                      <Button
                        variant="primary"
                        isLoading={isSavingQuota}
                        loadingText={t.common.saving}
                        className="h-9 px-3 text-xs"
                        onClick={async () => {
                          setQuotaError(null);
                          setEmpQuotaError(null);
                          let nextQuota: number | null = null;
                          if (!quotaUnlimited) {
                            const num = Number(quotaValue);
                            if (quotaValue.trim() === '' || !Number.isInteger(num) || num < 0) {
                              setQuotaError(t.users.quotaInvalid);
                              return;
                            }
                            nextQuota = num;
                          }
                          let nextEmpQuota: number | null = null;
                          if (!empQuotaUnlimited) {
                            const num = Number(empQuotaValue);
                            if (empQuotaValue.trim() === '' || !Number.isInteger(num) || num < 0) {
                              setEmpQuotaError(t.users.quotaInvalid);
                              return;
                            }
                            nextEmpQuota = num;
                          }
                          setIsSavingQuota(true);
                          try {
                            await updateUserApi(detailUser.idUser, {
                              userQuota: nextQuota,
                              employeeQuota: nextEmpQuota,
                            });
                            setIsEditingQuota(false);
                            setFeedback({ variant: 'success', message: t.users.quotaUpdateSuccess });
                            await loadDetail();
                          } catch (error) {
                            setFeedback({
                              variant: 'error',
                              message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
                            });
                          } finally {
                            setIsSavingQuota(false);
                          }
                        }}
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.common.save}</span>
                      </Button>
                    </div>
                  </div>
                ) : null}
              </Card>
            ) : null}

            {canManageAdminFeatureFlags && featureFlags ? (
              <Card padding="md" className="animate-card-enter space-y-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-neutral">
                      Kontrol Modul &amp; Fitur (Tenant Admin)
                    </h2>
                    <p className="text-xs text-neutral/60">
                      Hanya dapat diatur oleh SuperAdmin. Menonaktifkan fitur juga membatasi permission &amp; role tenant ini.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => setConfirmSaveFlagsOpen(true)}
                    isLoading={isSavingFlags}
                    loadingText={t.common.saving}
                    className="h-9 px-3 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Simpan Modul</span>
                  </Button>
                </div>

                <div className="space-y-3 rounded-xl border border-border bg-surface/50 p-4">
                  <Switch
                    id="admin-flag-self-attendance"
                    checked={featureFlags.selfAttendanceEnabled}
                    onChange={(val) =>
                      setFeatureFlags((prev) => (prev ? { ...prev, selfAttendanceEnabled: val } : prev))
                    }
                    disabled={isSavingFlags}
                    label="Aktifkan Absensi Mandiri (Clock In / Clock Out); jika mati hanya mengandalkan Upload / Admin"
                  />
                  <Switch
                    id="admin-flag-tax-bpjs"
                    checked={featureFlags.payrollTaxBpjsEnabled}
                    onChange={(val) =>
                      setFeatureFlags((prev) => (prev ? { ...prev, payrollTaxBpjsEnabled: val } : prev))
                    }
                    disabled={isSavingFlags}
                    label="Aktifkan Hitungan Otomatis BPJS & PPh 21 (tab Pajak & BPJS serta rinciannya di Slip/Laporan)"
                  />
                  <Switch
                    id="admin-flag-reimbursement"
                    checked={featureFlags.payrollReimbursementEnabled}
                    onChange={(val) =>
                      setFeatureFlags((prev) => (prev ? { ...prev, payrollReimbursementEnabled: val } : prev))
                    }
                    disabled={isSavingFlags}
                    label="Aktifkan Modul Reimbursement & opsi sertakan Reimbursement saat Create Payroll"
                  />
                  <Switch
                    id="admin-flag-thr-bonus"
                    checked={featureFlags.payrollThrBonusEnabled}
                    onChange={(val) =>
                      setFeatureFlags((prev) => (prev ? { ...prev, payrollThrBonusEnabled: val } : prev))
                    }
                    disabled={isSavingFlags}
                    label="Aktifkan Modul THR / Bonus & opsi sertakan THR / Bonus saat Create Payroll"
                  />
                </div>
              </Card>
            ) : null}

            {hasSubordinateSection ? (
              <Card padding="none" className="animate-card-enter overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-base font-bold text-neutral">
                      {t.users.subordinatesTitle}
                    </h2>
                    <Badge variant="primary" className="tabular-nums">
                      {t.users.subordinatesCount.replace(
                        '{count}',
                        String(subPagination.total),
                      )}
                    </Badge>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <SearchInput
                      value={subSearch}
                      onChange={setSubSearch}
                      placeholder={t.users.searchPlaceholder}
                      clearLabel={t.common.clear}
                      className="sm:w-64"
                    />
                    <Select
                      value={subStatus}
                      onChange={(val) => {
                        setSubStatus(val as '' | 'true' | 'false');
                        setSubPage(1);
                      }}
                      ariaLabel={t.users.colStatus}
                      options={[
                        { value: '', label: t.users.filterStatus },
                        { value: 'true', label: t.common.active },
                        { value: 'false', label: t.common.inactive },
                      ]}
                      className="sm:w-40"
                    />
                  </div>
                </div>

                {isSubLoading ? (
                  <div className="space-y-3 p-5">
                    {[1, 2, 3].map((row) => (
                      <Skeleton key={row} className="h-14 w-full" />
                    ))}
                  </div>
                ) : subordinates.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={<Users className="h-5 w-5" />}
                      title={t.users.emptyTitle}
                      description={t.users.subordinatesEmpty}
                    />
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                          <tr>
                            <th className="px-6 py-3.5">{t.users.colUser}</th>
                            <th className="px-6 py-3.5">{t.users.colRole}</th>
                            <th className="px-6 py-3.5">{t.users.colStatus}</th>
                            <th className="px-6 py-3.5">{t.users.colUpdated}</th>
                            <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                          {subordinates.map((child) => {
                            const childRoleName = getRoleName(child.idRole);
                            return (
                              <tr key={child.idUser} className="transition-colors hover:bg-surface/40">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold uppercase text-primary">
                                      {child.username.slice(0, 2)}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="truncate font-semibold text-neutral">
                                        @{child.username}
                                      </p>
                                      <p className="truncate text-xs text-neutral/60">
                                        {child.email ?? t.users.noEmail}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <Badge variant="primary">{childRoleName}</Badge>
                                </td>
                                <td className="px-6 py-4">
                                  <Badge variant={child.isActive ? 'tertiary' : 'neutral'}>
                                    {child.isActive ? t.common.active : t.common.inactive}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 text-xs text-neutral/65 tabular-nums">
                                  {formatDate(child.updatedAt ?? child.createdAt)}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <Button
                                    variant="ghost"
                                    onClick={() =>
                                      navigate(`/users/${child.idUser}`, {
                                        state: buildReturnState(location, undefined, returnTo),
                                      })
                                    }
                                    title={t.users.detailAction}
                                    aria-label={`${t.users.detailAction} ${child.username}`}
                                    className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                                  >
                                    <Eye className="h-4 w-4" aria-hidden="true" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="divide-y divide-border md:hidden">
                      {subordinates.map((child) => {
                        const childRoleName = getRoleName(child.idRole);
                        return (
                          <div key={child.idUser} className="space-y-3 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-neutral">@{child.username}</p>
                                <p className="truncate text-xs text-neutral/60">
                                  {child.email ?? t.users.noEmail}
                                </p>
                              </div>
                              <Badge variant={child.isActive ? 'tertiary' : 'neutral'}>
                                {child.isActive ? t.common.active : t.common.inactive}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <Badge variant="primary">{childRoleName}</Badge>
                              <Button
                                variant="ghost"
                                onClick={() =>
                                  navigate(`/users/${child.idUser}`, {
                                    state: buildReturnState(location, undefined, returnTo),
                                  })
                                }
                                title={t.users.detailAction}
                                aria-label={`${t.users.detailAction} ${child.username}`}
                                className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <Pagination
                      page={subPagination.page}
                      totalPages={subPagination.totalPages}
                      total={subPagination.total}
                      limit={subPagination.limit}
                      summaryText={paginationSummary}
                      prevLabel={t.common.previous}
                      nextLabel={t.common.next}
                      onPageChange={setSubPage}
                    />
                  </>
                )}
              </Card>
            ) : null}
          </>
        )}
      </div>

      <UserFormModal
        isOpen={isFormOpen}
        editingUser={detailUser}
        roles={roles}
        actorIsSuperAdmin={actorIsSuperAdmin}
        actorIsActualSuperAdmin={actorIsActualSuperAdmin}
        saasMode={saasMode}
        actorId={user?.id}
        onClose={() => setIsFormOpen(false)}
        onSuccess={(message) => {
          setFeedback({ variant: 'success', message });
          void loadDetail();
          void refreshUser();
        }}
      />

      <UserPermissionModal
        isOpen={isPermOpen}
        targetUser={detailUser}
        roleName={roleName}
        rolePermissions={
          roles.find(
            (r) => r.name.trim().toLowerCase() === roleName.trim().toLowerCase(),
          )?.permission ?? []
        }
        permissions={permissions}
        onClose={() => setIsPermOpen(false)}
        onSuccess={(message) => {
          setFeedback({ variant: 'success', message });
          void loadDetail();
        }}
      />

      <ConfirmDialog
        isOpen={confirmSaveFlagsOpen}
        variant="primary"
        title="Simpan Kontrol Modul & Fitur?"
        description="Perubahan ini akan mengaktifkan/menonaktifkan akses modul, menu, dan permission role untuk tenant Admin ini beserta seluruh bawahannya."
        confirmLabel={t.common.save}
        cancelLabel={t.common.cancel}
        isLoading={isSavingFlags}
        onCancel={() => setConfirmSaveFlagsOpen(false)}
        onConfirm={async () => {
          if (!detailUser || !featureFlags) return;
          setIsSavingFlags(true);
          try {
            const saved = await updateUserFeatureFlagsApi(detailUser.idUser, featureFlags);
            setFeatureFlags(saved);
            setConfirmSaveFlagsOpen(false);
            setFeedback({ variant: 'success', message: 'Kontrol Modul & Fitur berhasil diperbarui.' });
          } catch (error) {
            setConfirmSaveFlagsOpen(false);
            setFeedback({
              variant: 'error',
              message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
            });
          } finally {
            setIsSavingFlags(false);
          }
        }}
      />

      <ConfirmDialog
        isOpen={isDeactivateOpen}
        variant="danger"
        icon={<Ban className="h-5 w-5" aria-hidden="true" />}
        title={t.users.deactivateTitle}
        description={`${t.users.deactivateDescPrefix} @${detailUser?.username ?? ''}`}
        confirmLabel={t.users.deactivateConfirm}
        cancelLabel={t.common.cancel}
        isLoading={isDeactivating}
        onConfirm={handleConfirmDeactivate}
        onCancel={() => setIsDeactivateOpen(false)}
      />

      <ConfirmDialog
        isOpen={isPermanentStep1Open}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        title={`Hapus Permanen @${detailUser?.username ?? ''}?`}
        description={
          permanentDeleteImpact
            ? `Aksi ini akan menghapus akun @${permanentDeleteImpact.username} beserta ${permanentDeleteImpact.subUserCount} sub-user di bawah hierarkinya (total ${permanentDeleteImpact.totalUsersAffected} akun) dan melepas relasi ${permanentDeleteImpact.linkedEmployeeCount} pegawai terkait. Data yang dihapus tidak dapat dipulihkan.`
            : 'Aksi ini akan menghapus akun beserta seluruh hierarkinya secara permanen dan tidak dapat dipulihkan.'
        }
        confirmLabel="Lanjutkan Konfirmasi"
        cancelLabel={t.common.cancel}
        onConfirm={() => {
          setIsPermanentStep1Open(false);
          setIsPermanentStep2Open(true);
        }}
        onCancel={() => setIsPermanentStep1Open(false)}
      />

      <Modal
        isOpen={isPermanentStep2Open}
        title="Konfirmasi Akhir Hapus Permanen"
        size="sm"
        onClose={() => {
          if (!isPermanentDeleting) setIsPermanentStep2Open(false);
        }}
      >
        <div className="space-y-4">
          <AlertBanner
            variant="error"
            message={`Penghapusan permanen akan menghapus ${permanentDeleteImpact?.totalUsersAffected ?? 1} akun dan melepas ${permanentDeleteImpact?.linkedEmployeeCount ?? 0} relasi pegawai.`}
          />
          <FormField
            id="permanent-delete-username-confirm"
            label={`Ketik username "${detailUser?.username ?? ''}" untuk mengonfirmasi:`}
            required
          >
            <Input
              id="permanent-delete-username-confirm"
              value={permanentConfirmText}
              onChange={(e) => setPermanentConfirmText(e.target.value)}
              placeholder={detailUser?.username ?? ''}
              autoComplete="off"
              disabled={isPermanentDeleting}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isPermanentDeleting}
              onClick={() => setIsPermanentStep2Open(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={isPermanentDeleting}
              disabled={
                isPermanentDeleting ||
                !detailUser ||
                permanentConfirmText.trim() !== detailUser.username
              }
              onClick={() => void handleConfirmPermanentDelete()}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus Permanen Sekarang</span>
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
