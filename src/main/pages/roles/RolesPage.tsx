import { Copy, GripVertical, KeyRound, Plus, Shield, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Badge, Button, Card, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, PageHeader, Tabs } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { PermissionMasterTab } from '../../features/roles/PermissionMasterTab';
import { RoleFormModal } from '../../features/roles/RoleFormModal';
import { RoleMatrixPanel } from '../../features/roles/RoleMatrixPanel';
import { RoleUserAccessTab } from '../../features/roles/RoleUserAccessTab';
import { deleteRoleApi, listPermissionsApi, listRolesApi, reorderRolesApi } from '../../features/roles/roles.api';
import type { PermissionDto, RoleDto } from '../../features/roles/roles.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { buildActorPermissionMap, hasPermission, isAdminOrSuperAdmin, isSuperAdmin } from '../../lib/rbac';

export function RolesPage() {
  const { t } = useI18n();
  const { user, logout, refreshUser } = useAuth();
  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorIsAdmin = isAdminOrSuperAdmin(user);

  const [activeTab, setActiveTab] = useState<'matrix' | 'master' | 'user-access'>('matrix');
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [duplicatingRole, setDuplicatingRole] = useState<RoleDto | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleDto | null>(null);
  const [isDeletingRole, setIsDeletingRole] = useState(false);

  const [draggingRoleId, setDraggingRoleId] = useState<string | null>(null);
  const [dragOverInfo, setDragOverInfo] = useState<{ id: string; position: 'before' | 'after' } | null>(null);
  const roleItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rolesRef = useRef<RoleDto[]>(roles);
  rolesRef.current = roles;

  const canReadUsers = hasPermission(
    user,
    PermissionSubMenuCode.MENU_LIST_USERS,
    PermissionActionCode.READ,
  );
  const canCreate =
    hasPermission(user, PermissionSubMenuCode.MENU_ROLE_PERMISSION, PermissionActionCode.CREATE) ||
    hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.CREATE);
  const canUpdate =
    hasPermission(user, PermissionSubMenuCode.MENU_ROLE_PERMISSION, PermissionActionCode.UPDATE) ||
    hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.UPDATE);
  const canDelete =
    hasPermission(user, PermissionSubMenuCode.MENU_ROLE_PERMISSION, PermissionActionCode.DELETE) ||
    hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = t.roles.pageTitle;
  }, [t.roles.pageTitle]);

  const filterVisibleRoles = useCallback(
    (rolesRes: RoleDto[]) =>
      actorIsSuperAdmin
        ? rolesRes
        : rolesRes.filter((role) => {
            const nameLower = role.name.trim().toLowerCase();
            if (nameLower === 'superadmin' || nameLower === 'admin') return false;
            return !user?.roles.some((r) => r.trim().toLowerCase() === nameLower);
          }),
    [actorIsSuperAdmin, user?.roles],
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [rolesRes, permsRes] = await Promise.all([listRolesApi(), listPermissionsApi()]);
      const filteredRoles = filterVisibleRoles(rolesRes);
      setRoles(filteredRoles);
      setPermissions(permsRes);
      setSelectedRoleId((prev) => {
        if (prev && filteredRoles.some((r) => r.id === prev)) return prev;
        return filteredRoles[0]?.id ?? null;
      });
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [filterVisibleRoles, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? null;

  const visiblePermissions = useMemo(() => {
    if (actorIsSuperAdmin) return permissions;
    const actorMap = buildActorPermissionMap(user);
    const allowedParentCodes = new Set(
      permissions
        .filter((p) => p.type === 'submenu' && actorMap.has(p.code))
        .map((p) => p.parentCode)
        .filter((c): c is number => typeof c === 'number'),
    );
    return permissions.filter((p) =>
      p.type === 'menu'
        ? allowedParentCodes.has(p.code) || actorMap.has(p.code)
        : actorMap.has(p.code),
    );
  }, [actorIsSuperAdmin, permissions, user]);

  const handleRolePointerDown = (e: ReactPointerEvent<HTMLButtonElement>, sourceRoleId: string) => {
    if (!canUpdate || rolesRef.current.length < 2) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    setDraggingRoleId(sourceRoleId);
    let currentOver: { id: string; position: 'before' | 'after' } | null = null;

    const findTarget = (clientY: number): { id: string; position: 'before' | 'after' } | null => {
      const list = rolesRef.current;
      if (list.length === 0) return null;

      for (const item of list) {
        const el = roleItemRefs.current[item.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (clientY >= rect.top && clientY <= rect.bottom) {
          return {
            id: item.id,
            position: clientY < rect.top + rect.height / 2 ? 'before' : 'after',
          };
        }
      }

      const firstItem = list[0];
      const firstEl = firstItem ? roleItemRefs.current[firstItem.id] : null;
      if (firstItem && firstEl && clientY < firstEl.getBoundingClientRect().top) {
        return { id: firstItem.id, position: 'before' };
      }
      const lastItem = list[list.length - 1];
      const lastEl = lastItem ? roleItemRefs.current[lastItem.id] : null;
      if (lastItem && lastEl && clientY > lastEl.getBoundingClientRect().bottom) {
        return { id: lastItem.id, position: 'after' };
      }
      return null;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const target = findTarget(ev.clientY);
      currentOver = target;
      setDragOverInfo(target);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      setDraggingRoleId(null);
      setDragOverInfo(null);
    };

    const handlePointerCancel = () => {
      cleanup();
    };

    const handlePointerUp = async () => {
      const target = currentOver;
      cleanup();

      if (!target || target.id === sourceRoleId) return;
      const prevRoles = rolesRef.current;
      const sourceRole = prevRoles.find((r) => r.id === sourceRoleId);
      if (!sourceRole) return;

      const withoutSource = prevRoles.filter((r) => r.id !== sourceRoleId);
      const targetIndex = withoutSource.findIndex((r) => r.id === target.id);
      if (targetIndex === -1) return;

      const insertIndex = target.position === 'before' ? targetIndex : targetIndex + 1;
      const nextRoles: RoleDto[] = [
        ...withoutSource.slice(0, insertIndex),
        sourceRole,
        ...withoutSource.slice(insertIndex),
      ];

      const isChanged = nextRoles.some((r, idx) => r.id !== prevRoles[idx]?.id);
      if (!isChanged) return;

      const currentSelectedName = prevRoles.find((r) => r.id === selectedRoleId)?.name;
      setRoles(nextRoles);
      try {
        const savedAll = await reorderRolesApi(nextRoles.map((r) => r.id));
        const visibleSaved = filterVisibleRoles(savedAll);
        setRoles(visibleSaved);
        if (currentSelectedName) {
          const matched = visibleSaved.find(
            (r) => r.id === selectedRoleId || r.name.toLowerCase() === currentSelectedName.toLowerCase(),
          );
          if (matched) setSelectedRoleId(matched.id);
        }
        setFeedback({ variant: 'success', message: t.roles.reorderSuccess });
      } catch (error) {
        setRoles(prevRoles);
        setFeedback({
          variant: 'error',
          message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
  };

  const handleConfirmDeleteRole = async () => {
    if (!deletingRole) return;
    setIsDeletingRole(true);
    try {
      await deleteRoleApi(deletingRole.id);
      setDeletingRole(null);
      setFeedback({ variant: 'success', message: t.roles.deleteSuccess });
      await loadData();
    } catch (error) {
      setDeletingRole(null);
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsDeletingRole(false);
    }
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.roles.title}
          subtitle={t.roles.subtitle}
          action={
            activeTab === 'matrix' && canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-role',
                    label: t.roles.addRoleShort,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => setIsCreateRoleOpen(true),
                  },
                ]}
              />
            ) : null
          }
        />

        <Tabs
          variant="segmented"
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as 'matrix' | 'master' | 'user-access')}
          items={[
            {
              id: 'matrix',
              label: t.roles.tabMatrix,
              icon: <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
              badge: roles.length,
            },
            ...(canReadUsers
              ? [
                  {
                    id: 'user-access',
                    label: 'Akses per User',
                    icon: <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
                  },
                ]
              : []),
            ...(actorIsAdmin
              ? [
                  {
                    id: 'master',
                    label: t.roles.tabMasterPermission,
                    icon: <KeyRound className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
                    badge: visiblePermissions.length,
                  },
                ]
              : []),
          ]}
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

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
            <div className="lg:col-span-8">
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        ) : canReadUsers && activeTab === 'user-access' ? (
          <RoleUserAccessTab
            roles={roles}
            permissions={permissions}
            onFeedback={setFeedback}
          />
        ) : actorIsAdmin && activeTab === 'master' ? (
          <PermissionMasterTab
            permissions={visiblePermissions}
            canCreate={false}
            canUpdate={false}
            canDelete={false}
            onRefresh={loadData}
          />
        ) : roles.length === 0 ? (
          <EmptyState
            icon={<Shield className="h-5 w-5" />}
            title={t.roles.emptyRolesTitle}
            description={t.roles.emptyRolesDesc}
            action={
              canCreate ? (
                <Button onClick={() => setIsCreateRoleOpen(true)}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.roles.addRole}</span>
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Left Master Panel */}
            <Card padding="sm" className="w-full shrink-0 space-y-2 lg:w-80">
              <p className="px-2 pt-1 text-xs font-bold uppercase tracking-wider text-neutral/55">
                {t.roles.roleListTitle}
              </p>
              <div className="space-y-1.5" role="list">
                {roles.map((role) => {
                  const isSelected = role.id === selectedRoleId;
                  const isDragging = role.id === draggingRoleId;
                  const showLineBefore =
                    dragOverInfo?.id === role.id &&
                    dragOverInfo.position === 'before' &&
                    draggingRoleId !== role.id;
                  const showLineAfter =
                    dragOverInfo?.id === role.id &&
                    dragOverInfo.position === 'after' &&
                    draggingRoleId !== role.id;
                  const normalized = role.name.trim().toLowerCase();
                  const isSystem = normalized === 'superadmin' || normalized === 'admin';
                  const activeCount =
                    normalized === 'superadmin'
                      ? permissions.length
                      : role.permission.filter((p) => p.actions.length > 0).length;

                  return (
                    <div key={role.id} className="relative" role="listitem">
                      {showLineBefore ? (
                        <div className="mb-1 h-0.5 w-full rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                      ) : null}

                      <div
                        ref={(el) => {
                          roleItemRefs.current[role.id] = el;
                        }}
                        className={`flex w-full items-center gap-1.5 rounded-xl border px-2 py-2.5 transition-all duration-150 motion-reduce:transition-none ${
                          isDragging
                            ? 'z-10 scale-[1.02] border-primary bg-white opacity-95 shadow-lg ring-2 ring-primary/30 motion-reduce:transform-none'
                            : isSelected
                              ? 'border-primary bg-primary/5 shadow-xs'
                              : 'border-border bg-white hover:border-primary/40 hover:bg-surface/50'
                        }`}
                      >
                        {canUpdate && roles.length > 1 ? (
                          <button
                            type="button"
                            onPointerDown={(e) => handleRolePointerDown(e, role.id)}
                            aria-label={`${t.roles.dragHandleLabel}: ${role.name}`}
                            title={t.roles.dragHandleLabel}
                            className="flex h-9 w-7 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-neutral/40 transition-colors hover:bg-primary/10 hover:text-primary active:cursor-grabbing active:bg-primary/15 active:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                          >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => setSelectedRoleId(role.id)}
                          className="min-w-0 flex-1 rounded-lg px-1.5 py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                isSelected ? 'bg-primary' : 'bg-border'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate font-display text-sm font-bold text-neutral">
                              {role.name}
                            </span>
                          </div>
                          <p className="mt-0.5 pl-4 text-xs text-neutral/60 tabular-nums">
                            {t.roles.activePermCount.replace('{count}', String(activeCount))}
                          </p>
                        </button>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {isSystem ? (
                            <Badge variant="secondary">
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              {t.roles.systemBadge}
                            </Badge>
                          ) : role.isTemplate ? (
                            <Badge variant="neutral">{t.roles.templateBadge}</Badge>
                          ) : null}

                          {canCreate ? (
                            <button
                              type="button"
                              onClick={() => setDuplicatingRole(role)}
                              aria-label={`${t.roles.duplicateAction} ${role.name}`}
                              title={t.roles.duplicateAction}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral/55 transition-all duration-150 hover:bg-primary/10 hover:text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 motion-reduce:transition-none"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </div>

                      {showLineAfter ? (
                        <div className="mt-1 h-0.5 w-full rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Right Detail Matrix Panel */}
            <div className="min-w-0 flex-1">
              {selectedRole ? (
                <RoleMatrixPanel
                  key={selectedRole.id}
                  role={selectedRole}
                  permissions={permissions}
                  canUpdate={canUpdate}
                  canDelete={canDelete}
                  onUpdated={(updated, message) => {
                    setRoles((prev) =>
                      prev.map((r) =>
                        r.id === selectedRole.id || r.id === updated.id ? updated : r,
                      ),
                    );
                    setSelectedRoleId(updated.id);
                    setFeedback({ variant: 'success', message });
                    void refreshUser();
                  }}
                  onRequestDelete={(role) => setDeletingRole(role)}
                />
              ) : null}
            </div>
          </div>
        )}
      </div>

      <RoleFormModal
        isOpen={isCreateRoleOpen || Boolean(duplicatingRole)}
        duplicateFromRole={duplicatingRole}
        permissions={permissions}
        existingRoleNames={roles.map((r) => r.name)}
        onClose={() => {
          setIsCreateRoleOpen(false);
          setDuplicatingRole(null);
        }}
        onCreated={(created) => {
          setRoles((prev) => [...prev, created]);
          setSelectedRoleId(created.id);
          setFeedback({ variant: 'success', message: t.roles.createSuccess });
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingRole)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        title={t.roles.deleteTitle}
        description={`${t.roles.deleteDescPrefix} ${deletingRole?.name ?? ''}`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeletingRole}
        onConfirm={handleConfirmDeleteRole}
        onCancel={() => setDeletingRole(null)}
      />
    </DashboardLayout>
  );
}
